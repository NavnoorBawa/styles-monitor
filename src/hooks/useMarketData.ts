'use client';

import { useState, useEffect, useRef } from 'react';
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
}

// Client-side cache so switching markets back doesn't re-fetch within the session
const clientCache: Partial<Record<Market, {
  companies: Company[];
  isLive: boolean;
  staticFallbackCount: number;
  staticFallbackTickers: string[];
  ts: number;
}>> = {};
const CLIENT_CACHE_TTL = 5 * 60 * 1000;

export function useMarketData(market: Market): MarketDataState {
  const [state, setState] = useState<MarketDataState>(() => ({
    companies: COMPANIES.filter((c) => c.country === market),
    isLoading: true,
    isLive: false,
    error: null,
    staticFallbackCount: 0,
    staticFallbackTickers: [],
  }));

  // Track latest market so stale responses don't clobber state
  const latestMarket = useRef(market);

  useEffect(() => {
    latestMarket.current = market;

    // Immediately show static data so the table is never empty while fetching
    setState({
      companies: COMPANIES.filter((c) => c.country === market),
      isLoading: true,
      isLive: false,
      error: null,
      staticFallbackCount: 0,
      staticFallbackTickers: [],
    });

    // Return cached if fresh
    const cached = clientCache[market];
    if (cached && Date.now() - cached.ts < CLIENT_CACHE_TTL) {
      setState({
        companies: cached.companies,
        isLoading: false,
        isLive: cached.isLive,
        error: null,
        staticFallbackCount: cached.staticFallbackCount,
        staticFallbackTickers: cached.staticFallbackTickers,
      });
      return;
    }

    const controller = new AbortController();

    fetch(`/api/market-data?market=${market}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data: {
        companies: Company[];
        isLive: boolean;
        staticFallbackCount?: number;
        staticFallbackTickers?: string[];
      }) => {
        if (latestMarket.current !== market) return; // stale response

        const fallbackCount   = data.staticFallbackCount   ?? 0;
        const fallbackTickers = data.staticFallbackTickers ?? [];

        clientCache[market] = {
          companies: data.companies,
          isLive: data.isLive,
          staticFallbackCount: fallbackCount,
          staticFallbackTickers: fallbackTickers,
          ts: Date.now(),
        };

        setState({
          companies: data.companies,
          isLoading: false,
          isLive: data.isLive,
          error: null,
          staticFallbackCount: fallbackCount,
          staticFallbackTickers: fallbackTickers,
        });
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        if (latestMarket.current !== market) return;

        console.warn('[useMarketData] Falling back to static data:', err.message);
        setState((prev) => ({
          ...prev,
          isLoading: false,
          isLive: false,
          error: 'Could not reach Yahoo Finance — showing static sample data.',
          staticFallbackCount: 0,
          staticFallbackTickers: [],
        }));
      });

    return () => controller.abort();
  }, [market]);

  return state;
}
