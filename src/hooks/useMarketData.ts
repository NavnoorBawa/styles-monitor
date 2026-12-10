'use client';

import { useState, useEffect, useMemo } from 'react';
import { Company, Market, COMPANIES } from '@/data/companies';

export interface MarketDataState {
  companies: Company[];
  isLoading: boolean;
  isLive: boolean;
  error: string | null;
  // How many tickers fully fell back to static sample data this fetch
  staticFallbackCount: number;
  // Which specific tickers fell back
  staticFallbackTickers: string[];
  // Latest Yahoo quote time in the live data (ISO 8601); null for sample data
  asOf: string | null;
  // When the server retrieved the data from Yahoo Finance (ISO 8601)
  retrievedAt: string | null;
}

interface MarketDataPayload {
  companies: Company[];
  isLive: boolean;
  staticFallbackCount: number;
  staticFallbackTickers: string[];
  asOf: string | null;
  retrievedAt: string | null;
}

interface MarketDataResult {
  market: Market;
  payload: MarketDataPayload;
  error: string | null;
}

// Refresh interval while the page stays open; matches the server cache TTL.
const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

// Client-side cache so switching markets back doesn't re-fetch within the session
const clientCache: Partial<Record<Market, { payload: MarketDataPayload; ts: number }>> = {};

const staticPayload = (market: Market): MarketDataPayload => ({
  companies: COMPANIES.filter((c) => c.country === market),
  isLive: false,
  staticFallbackCount: 0,
  staticFallbackTickers: [],
  asOf: null,
  retrievedAt: null,
});

async function loadMarketData(market: Market, signal: AbortSignal): Promise<MarketDataPayload> {
  const cached = clientCache[market];
  if (cached && Date.now() - cached.ts < REFRESH_INTERVAL_MS) return cached.payload;

  const res = await fetch(`/api/market-data?market=${market}`, { signal, cache: 'no-store' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data: Partial<MarketDataPayload> & Pick<MarketDataPayload, 'companies' | 'isLive'> = await res.json();

  const payload: MarketDataPayload = {
    companies: data.companies,
    isLive: data.isLive,
    staticFallbackCount: data.staticFallbackCount ?? 0,
    staticFallbackTickers: data.staticFallbackTickers ?? [],
    asOf: data.asOf ?? null,
    retrievedAt: data.retrievedAt ?? null,
  };
  clientCache[market] = { payload, ts: Date.now() };
  return payload;
}

export function useMarketData(market: Market): MarketDataState {
  // The latest result is keyed by market, so switching markets shows that
  // market's static sample data immediately instead of the previous market's.
  const [result, setResult] = useState<MarketDataResult | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);
  const fallback = useMemo(() => staticPayload(market), [market]);

  // Re-fetch periodically so a page left open keeps showing current data.
  useEffect(() => {
    const id = setInterval(() => setRefreshTick((tick) => tick + 1), REFRESH_INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    loadMarketData(market, controller.signal)
      .then((payload) => setResult({ market, payload, error: null }))
      .catch((err: Error) => {
        if (err.name === 'AbortError') return;
        console.warn('[useMarketData] Falling back to static data:', err.message);
        setResult((prev) =>
          // A failed background refresh keeps the last live data for this market.
          prev?.market === market && prev.payload.isLive
            ? prev
            : {
                market,
                payload: staticPayload(market),
                error: 'Could not reach Yahoo Finance — showing static sample data.',
              },
        );
      });

    return () => controller.abort();
  }, [market, refreshTick]);

  if (result?.market === market) {
    return { ...result.payload, error: result.error, isLoading: false };
  }

  // Show static data immediately so the table is never empty while fetching
  return { ...fallback, error: null, isLoading: true };
}
