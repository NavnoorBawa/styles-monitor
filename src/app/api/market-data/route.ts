import { NextRequest, NextResponse } from 'next/server';
import YahooFinance from 'yahoo-finance2';
const yahooFinance = new YahooFinance({ suppressNotices: ['yahooSurvey', 'ripHistorical'] });
import { TICKER_MAP } from '@/data/tickers';
import { COMPANIES, Market } from '@/data/companies';

// ── In-memory cache ──────────────────────────────────────────────────────────
interface MarketDataPayload {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  companies: any[];
  isLive: boolean;
  staticFallbackCount: number;
  staticFallbackTickers: string[];
  // Most recent Yahoo regularMarketTime among the live quotes (ISO 8601), or
  // null when no live quote carried one. Derived from the data, never the clock.
  asOf: string | null;
  // When this server fetched the payload from Yahoo Finance (ISO 8601).
  retrievedAt: string;
}
interface CacheEntry {
  payload: MarketDataPayload;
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
// Reference: Parkinson (1980), "The Extreme Value Method for Estimating the
//            Variance of the Rate of Return", Journal of Business.
function parkinsonVol(high52: number | null, low52: number | null): number | null {
  if (high52 === null || low52 === null || low52 <= 0 || high52 <= low52) return null;
  const parkinsonConst = 1 / (4 * Math.log(2));
  const lnRatio = Math.log(high52 / low52);
  const varianceEstimate = parkinsonConst * lnRatio * lnRatio;
  return Math.sqrt(varianceEstimate) * 100;
}

// ── Asset Growth Rate from fundamentalsTimeSeries ─────────────────────────────
// Computes year-over-year total asset growth from Yahoo Finance's
// fundamentalsTimeSeries endpoint (module: 'all').
// The old balanceSheetHistory module has been broken since Nov 2024.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function assetGrowthFromTimeSeries(entries: any[]): number | null {
  if (!Array.isArray(entries) || entries.length < 2) return null;

  // Entries come sorted oldest → newest. We want the two most recent.
  // Filter to entries that actually have totalAssets
  const withAssets = entries
    .filter((e) => safeNum(e?.totalAssets) !== null)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  if (withAssets.length < 2) return null;

  const prior   = safeNum(withAssets[withAssets.length - 2]?.totalAssets);
  const current = safeNum(withAssets[withAssets.length - 1]?.totalAssets);

  if (current === null || prior === null || prior === 0) return null;
  return ((current - prior) / Math.abs(prior)) * 100;
}

// ── Momentum from chart() API ─────────────────────────────────────────────────
// Computes 12-month price return from Yahoo Finance chart data.
// This is the most reliable source for momentum since the quoteSummary
// fiftyTwoWeekChange field is inconsistently named across versions.
async function fetchMomentumFromChart(
  yahooTicker: string
): Promise<number | null> {
  try {
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

    const chart = await yahooFinance.chart(yahooTicker, {
      period1: oneYearAgo.toISOString().split('T')[0],
      interval: '1mo',
    });

    if (!chart?.quotes || chart.quotes.length < 2) return null;

    const firstClose = safeNum(chart.quotes[0]?.close);
    const lastClose  = safeNum(chart.quotes[chart.quotes.length - 1]?.close);

    if (firstClose === null || lastClose === null || firstClose === 0) return null;
    return ((lastClose - firstClose) / firstClose) * 100;
  } catch {
    return null;
  }
}

// ── Fetch fundamentals time series for a ticker ──────────────────────────────
async function fetchFundamentals(
  yahooTicker: string
// eslint-disable-next-line @typescript-eslint/no-explicit-any
): Promise<any[]> {
  try {
    const twoYearsAgo = new Date();
    twoYearsAgo.setFullYear(twoYearsAgo.getFullYear() - 3);

    const result = await yahooFinance.fundamentalsTimeSeries(yahooTicker, {
      type: 'annual',
      period1: twoYearsAgo.toISOString().split('T')[0],
      period2: new Date().toISOString().split('T')[0],
      module: 'all',
    });

    return Array.isArray(result) ? result : [];
  } catch {
    return [];
  }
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
  momentum: number | null,
  investment: number | null,
) {
  // ── Size ─────────────────────────────────────────────────────────────────
  const rawCap = safeNum(summary?.marketCap) ?? safeNum(stats?.marketCap);
  const size = rawCap !== null ? rawCap / 1e9 : null;

  // ── Value / Growth ────────────────────────────────────────────────────────
  const pb = safeNum(stats?.priceToBook);
  const valueGrowth = pb !== null && pb > 0 ? 1 / pb : null;

  // ── Profitability ─────────────────────────────────────────────────────────
  const roe = safeNum(financial?.returnOnEquity);
  const profitability = roe !== null ? roe * 100 : null;

  // ── Volatility (Parkinson Range Estimator) ────────────────────────────────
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
    return NextResponse.json({ ...cached.payload, fromCache: true });
  }

  const tickers = TICKER_MAP[market];
  const staticPool = COMPANIES.filter((c) => c.country === market);

  // ── Parallel fetch: quoteSummary + chart (momentum) + fundamentals (investment)
  const settled = await Promise.allSettled(
    tickers.map(async (t) => {
      // Fire all three API calls in parallel for each ticker
      const [quoteSummaryResult, momentumResult, fundamentalsResult] = await Promise.allSettled([
        yahooFinance.quoteSummary(t.yahooTicker, {
          modules: ['defaultKeyStatistics', 'financialData', 'summaryDetail', 'price'],
        }),
        fetchMomentumFromChart(t.yahooTicker),
        fetchFundamentals(t.yahooTicker),
      ]);

      return {
        quoteSummary: quoteSummaryResult.status === 'fulfilled' ? quoteSummaryResult.value : null,
        momentum: momentumResult.status === 'fulfilled' ? momentumResult.value : null,
        fundamentals: fundamentalsResult.status === 'fulfilled' ? fundamentalsResult.value : null,
        quoteSummaryError: quoteSummaryResult.status === 'rejected'
          ? String(quoteSummaryResult.reason?.message ?? quoteSummaryResult.reason)
          : null,
      };
    })
  );

  let anyLive = false;
  let latestMarketTime: number | null = null;
  const fallbackTickers: string[] = [];

  const companies = tickers.map((t, i) => {
    const result = settled[i];
    const staticFallback = staticPool.find((c) => c.ticker === t.appTicker);

    if (result.status === 'fulfilled' && result.value.quoteSummary) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const r = result.value.quoteSummary as any;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const stats     = (r.defaultKeyStatistics ?? {}) as Record<string, any>;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const financial = (r.financialData        ?? {}) as Record<string, any>;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const summary   = (r.summaryDetail        ?? {}) as Record<string, any>;

      // ── As-of: latest regular-market quote time reported by Yahoo
      const marketTime = r.price?.regularMarketTime ? new Date(r.price.regularMarketTime).getTime() : NaN;
      if (Number.isFinite(marketTime) && (latestMarketTime === null || marketTime > latestMarketTime)) {
        latestMarketTime = marketTime;
      }

      // ── Momentum: prefer chart-computed 12m return, fallback to quoteSummary 52WeekChange
      const chartMomentum = result.value.momentum;
      // yahoo-finance2 returns the field as '52WeekChange' (not camelCased)
      const qsMomentum = safeNum(stats?.['52WeekChange']);
      const momentum = chartMomentum ?? (qsMomentum !== null ? qsMomentum * 100 : null);

      // ── Investment: real YoY total asset growth from fundamentalsTimeSeries
      const fundamentals = result.value.fundamentals;
      const investment = assetGrowthFromTimeSeries(fundamentals ?? []);

      const live = buildCompany(t.appTicker, t.name, market, stats, financial, summary, momentum, investment);

      // Fill any still-null metric with static sample as named fallback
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

      (Object.keys(resolvedMetrics) as (keyof typeof resolvedMetrics)[]).forEach((key) => {
        metricSources[key] = live.metrics[key] !== null ? 'live' : 'static';
      });

      anyLive = true;
      return { ...live, metrics: resolvedMetrics, metricSources };
    }

    // Full per-ticker fallback
    const reason = result.status === 'fulfilled'
      ? result.value.quoteSummaryError ?? 'no quoteSummary data'
      : String(result.reason?.message ?? result.reason);
    console.warn(`[market-data] Failed for ${t.yahooTicker}: ${reason}`);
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
      metricSources: {
        size: 'static', valueGrowth: 'static', momentum: 'static',
        profitability: 'static', investment: 'static', volatility: 'static',
      } as Record<string, 'live' | 'static'>,
    };
  });

  const payload: MarketDataPayload = {
    companies,
    isLive: anyLive,
    staticFallbackCount: fallbackTickers.length,
    staticFallbackTickers: fallbackTickers,
    asOf: latestMarketTime !== null ? new Date(latestMarketTime).toISOString() : null,
    retrievedAt: new Date().toISOString(),
  };

  if (anyLive) {
    cache[market] = { payload, timestamp: Date.now() };
  }

  return NextResponse.json(payload);
}
