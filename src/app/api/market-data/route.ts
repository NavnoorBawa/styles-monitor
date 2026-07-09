import { NextRequest, NextResponse } from 'next/server';
import YahooFinance from 'yahoo-finance2';
const yahooFinance = new YahooFinance();
import { TICKER_MAP } from '@/data/tickers';
import { COMPANIES, Market } from '@/data/companies';

// ── In-memory cache ──────────────────────────────────────────────────────────
interface CacheEntry {
  data: ReturnType<typeof buildCompany>[];
  timestamp: number;
}
const cache: Partial<Record<Market, CacheEntry>> = {};
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

// ── Type helpers ─────────────────────────────────────────────────────────────
function safeNum(val: number | null | undefined): number | null {
  if (val === null || val === undefined || !isFinite(val)) return null;
  return val;
}

// ── Parkinson Estimator ───────────────────────────────────────────────────────
// Uses the 52-week High/Low range to estimate annualized price volatility.
// Formula: σ = ln(H/L) / (2 * sqrt(ln(4) * T))  where T = 1 trading year.
// This is a statistically-grounded, range-based volatility measure — far more
// accurate than the beta × 20 proxy which confounds systematic and total risk.
// Reference: Parkinson (1980), "The Extreme Value Method for Estimating the
//            Variance of the Rate of Return", Journal of Business.
function parkinsonVol(high52: number | null, low52: number | null): number | null {
  if (high52 === null || low52 === null || low52 <= 0 || high52 <= low52) return null;
  // Parkinson constant: 1 / (4 * ln(2)) ≈ 0.3607
  const parkinsonConst = 1 / (4 * Math.log(2));
  const lnRatio = Math.log(high52 / low52);
  const varianceEstimate = parkinsonConst * lnRatio * lnRatio;
  // Annualized: sqrt(variance) gives annualized vol (already in annual units
  // since H/L spans ~252 trading days). Multiply by 100 for percentage.
  return Math.sqrt(varianceEstimate) * 100;
}

// ── Asset Growth Rate ─────────────────────────────────────────────────────────
// Computes year-over-year total asset growth from the balance sheet history.
// This is the standard "Investment" factor used in Fama-French 5-factor models.
// (current year total assets − prior year total assets) / prior year total assets
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function assetGrowthRate(balanceSheet: Record<string, any> | null): number | null {
  if (!balanceSheet) return null;
  // Yahoo Finance returns statements newest-first
  const statements = balanceSheet?.balanceSheetStatements;
  if (!Array.isArray(statements) || statements.length < 2) return null;

  const current = safeNum(statements[0]?.totalAssets);
  const prior   = safeNum(statements[1]?.totalAssets);

  if (current === null || prior === null || prior === 0) return null;
  return ((current - prior) / Math.abs(prior)) * 100;
}

function buildCompany(
  appTicker: string,
  name: string,
  market: Market,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  stats: Record<string, any>,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  financial: Record<string, any>,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  summary: Record<string, any>,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  balanceSheet: Record<string, any> | null,
) {
  // ── Size ─────────────────────────────────────────────────────────────────
  // Market cap in USD billions.  Prefer summaryDetail (more reliable),
  // fall back to defaultKeyStatistics.
  const rawCap = safeNum(summary?.marketCap) ?? safeNum(stats?.marketCap);
  const size = rawCap !== null ? rawCap / 1e9 : null;

  // ── Value / Growth ────────────────────────────────────────────────────────
  // Book-to-Market ratio = 1 / (Price-to-Book).
  // Higher B/M  → cheaper asset base → "Value"
  // Lower  B/M  → growth premium baked in → "Growth"
  const pb = safeNum(stats?.priceToBook);
  const valueGrowth = pb !== null && pb > 0 ? 1 / pb : null;

  // ── Momentum ──────────────────────────────────────────────────────────────
  // 52-week total price return (decimal → percent).
  const w52 = safeNum(stats?.fiftyTwoWeekChange);
  const momentum = w52 !== null ? w52 * 100 : null;

  // ── Profitability ─────────────────────────────────────────────────────────
  // Return on Equity (decimal → percent).
  const roe = safeNum(financial?.returnOnEquity);
  const profitability = roe !== null ? roe * 100 : null;

  // ── Investment (Asset Growth Rate) ─────────────────────────────────────────
  // Real Fama-French Investment factor: YoY growth in total assets from the
  // balance sheet.  Previously this used earningsGrowth as a proxy (wrong).
  const investment = assetGrowthRate(balanceSheet);

  // ── Volatility (Parkinson Range Estimator) ────────────────────────────────
  // True annualised volatility estimated from 52-week price range using the
  // Parkinson (1980) log-range formula.  Previously this was beta × 20 which
  // conflates systematic (market) risk with total price variance.
  const high52 = safeNum(summary?.fiftyTwoWeekHigh) ?? safeNum(stats?.fiftyTwoWeekHigh);
  const low52  = safeNum(summary?.fiftyTwoWeekLow)  ?? safeNum(stats?.fiftyTwoWeekLow);
  const volatility = parkinsonVol(high52, low52);

  return {
    ticker: appTicker,
    name,
    country: market,
    metrics: { size, valueGrowth, momentum, profitability, investment, volatility },
  };
}

// ── GET handler ───────────────────────────────────────────────────────────────
export async function GET(request: NextRequest) {
  const marketParam = request.nextUrl.searchParams.get('market') as Market | null;

  if (!marketParam || !(marketParam in TICKER_MAP)) {
    return NextResponse.json({ error: 'Unknown market' }, { status: 400 });
  }

  const market = marketParam as Market;

  // Return cached data if still fresh
  const cached = cache[market];
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return NextResponse.json({ companies: cached.data, isLive: true, fromCache: true });
  }

  const tickers = TICKER_MAP[market];
  const staticPool = COMPANIES.filter((c) => c.country === market);

  // Fetch all tickers in parallel; capture failures individually.
  // We now include 'balanceSheetHistory' to compute the real Investment factor.
  const settled = await Promise.allSettled(
    tickers.map((t) =>
      yahooFinance.quoteSummary(t.yahooTicker, {
        modules: ['defaultKeyStatistics', 'financialData', 'summaryDetail', 'balanceSheetHistory'],
      })
    )
  );

  let anyLive = false;
  // Track how many tickers fell back to static data for transparency
  const fallbackTickers: string[] = [];

  const companies = tickers.map((t, i) => {
    const result = settled[i];
    const staticFallback = staticPool.find((c) => c.ticker === t.appTicker);

    if (result.status === 'fulfilled') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const r = result.value as any;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const stats       = (r.defaultKeyStatistics  ?? {}) as Record<string, any>;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const financial   = (r.financialData         ?? {}) as Record<string, any>;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const summary     = (r.summaryDetail         ?? {}) as Record<string, any>;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const balSheet    = (r.balanceSheetHistory   ?? null) as Record<string, any> | null;

      const live = buildCompany(t.appTicker, t.name, market, stats, financial, summary, balSheet);

      // Fill any null metric with the static sample as a named fallback.
      // Static values used as fallback are flagged in the metricSources map.
      const sm = staticFallback?.metrics;
      const metricSources: Record<string, 'live' | 'static'> = {};

      const resolvedMetrics = {
        size:          live.metrics.size          ?? sm?.size          ?? 0,
        valueGrowth:   live.metrics.valueGrowth   ?? sm?.valueGrowth   ?? 0,
        momentum:      live.metrics.momentum      ?? sm?.momentum      ?? 0,
        profitability: live.metrics.profitability ?? sm?.profitability ?? 0,
        investment:    live.metrics.investment    ?? sm?.investment    ?? 0,
        volatility:    live.metrics.volatility    ?? sm?.volatility    ?? 0,
      };

      // Record source for each metric
      (Object.keys(resolvedMetrics) as (keyof typeof resolvedMetrics)[]).forEach((key) => {
        metricSources[key] = live.metrics[key] !== null ? 'live' : 'static';
      });

      anyLive = true;
      return { ...live, metrics: resolvedMetrics, metricSources };
    }

    // Full per-ticker fallback to static sample data
    console.warn(`[market-data] Failed for ${t.yahooTicker}:`, (result as PromiseRejectedResult).reason?.message);
    fallbackTickers.push(t.appTicker);

    const sm = staticFallback?.metrics;
    return {
      ticker: t.appTicker,
      name:   t.name,
      country: market,
      metrics: {
        size:          sm?.size          ?? 0,
        valueGrowth:   sm?.valueGrowth   ?? 0,
        momentum:      sm?.momentum      ?? 0,
        profitability: sm?.profitability ?? 0,
        investment:    sm?.investment    ?? 0,
        volatility:    sm?.volatility    ?? 0,
      },
      // All metrics are static for this ticker
      metricSources: {
        size: 'static', valueGrowth: 'static', momentum: 'static',
        profitability: 'static', investment: 'static', volatility: 'static',
      } as Record<string, 'live' | 'static'>,
    };
  });

  // Cache successful responses
  if (anyLive) {
    cache[market] = { data: companies, timestamp: Date.now() };
  }

  return NextResponse.json({
    companies,
    isLive: anyLive,
    // Expose fallback count so the UI can warn users transparently
    staticFallbackCount: fallbackTickers.length,
    staticFallbackTickers: fallbackTickers,
  });
}
