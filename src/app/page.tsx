'use client';

import { useState } from 'react';
import { ShieldCheck, BarChart3, Cpu, AlertTriangle, Clock } from 'lucide-react';
import ControlBar from '@/components/ControlBar';
import AdvancedPanel from '@/components/AdvancedPanel';
import StyleTable from '@/components/StyleTable';
import Methodology from '@/components/Methodology';
import { useStyleEngine, SortColumn, SortDirection, Thresholds } from '@/hooks/useStyleEngine';
import { useMarketData } from '@/hooks/useMarketData';
import { Market } from '@/data/companies';

// Formats an ISO timestamp from the data in the viewer's locale and time zone.
function formatTimestamp(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short', timeZoneName: 'short' });
}

export default function Home() {
  // 1. Core State Management
  const [selectedCountry, setSelectedCountry] = useState<Market>('USA');
  const [globalHigh, setGlobalHigh] = useState<number>(70);
  const [globalLow, setGlobalLow] = useState<number>(30);
  const [overrides, setOverrides] = useState<Record<string, Thresholds>>({});
  const [isAdvancedOpen, setIsAdvancedOpen] = useState<boolean>(false);

  // Sorting State
  const [sortColumn, setSortColumn] = useState<SortColumn>('company');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  // 2. Live Market Data Hook — fetches Yahoo Finance, falls back to static data
  const { companies: liveCompanies, isLoading, isLive, error, staticFallbackCount, staticFallbackTickers, asOf, retrievedAt } = useMarketData(selectedCountry);
  const asOfLabel = formatTimestamp(asOf);
  const retrievedLabel = formatTimestamp(retrievedAt);

  // 3. Quant Factor Engine Hook (now driven by live or static data)
  const processedCompanies = useStyleEngine({
    selectedCountry,
    companies: liveCompanies,
    globalHigh,
    globalLow,
    overrides,
    sortColumn,
    sortDirection,
  });

  // 4. Sorting Handler
  const handleSort = (column: SortColumn) => {
    if (sortColumn === column) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortColumn(column);
      setSortDirection(column === 'company' ? 'asc' : 'desc');
    }
  };

  return (
    <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-6">

      {/* 1. INSTITUTIONAL HEADER & BANNER */}
      <header className="bg-panel-bg border border-panel-border rounded-lg p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-sky-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 left-10 w-72 h-72 bg-gradient-to-tr from-teal-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 relative z-10">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#101E31] border border-sky-500/20 text-xs font-semibold text-sky-400 uppercase tracking-wider mb-2">
              <Cpu className="w-3.5 h-3.5" />
              <span>Factor Classification Engine</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-text-bright tracking-tight">
              Global Equity Style Classification Engine
            </h1>

            <p className="text-xs text-text-muted mt-1.5 max-w-2xl leading-relaxed">
              Institutional quantitative framework computing cross-sectional factor percentiles inside regional portfolios.
              Dynamically maps equities into Size, Value-Growth, Momentum, Profitability, Investment, and Volatility buckets
              using Yahoo Finance data (delayed/unofficial). Not investment advice.
            </p>
          </div>

          {/* Engine Status Widgets */}
          <div className="flex flex-row md:flex-col lg:flex-row items-center gap-4 bg-[#0B1320] border border-panel-border/60 p-4 rounded-lg self-start shrink-0">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <div className="leading-none">
                <span className="block text-[9px] text-text-muted uppercase tracking-wider font-semibold">Engine Status</span>
                <span className="font-mono text-xs font-bold text-text-bright">ONLINE</span>
              </div>
            </div>
            <div className="hidden sm:block w-[1px] h-8 bg-panel-border/60 md:hidden lg:block" />
            {/* Live / Sample data badge — updates dynamically */}
            <div className="flex items-center gap-2">
              {isLoading ? (
                <span className="inline-block w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              ) : isLive ? (
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
              ) : (
                <span className="inline-block w-2 h-2 rounded-full bg-slate-500" />
              )}
              <div className="leading-none">
                <span className="block text-[9px] text-text-muted uppercase tracking-wider font-semibold">Data Feed</span>
                <span className={`font-mono text-xs font-bold ${isLive ? 'text-emerald-400' : 'text-slate-400'}`}>
                  {isLoading ? 'FETCHING…' : isLive ? 'LIVE (YF)' : 'SAMPLE DATA'}
                </span>
              </div>
            </div>
            <div className="hidden sm:block w-[1px] h-8 bg-panel-border/60 md:hidden lg:block" />
            {/* As-of date taken from the latest quote time in the fetched data */}
            <div className="flex items-center gap-2" title={retrievedLabel ? `Retrieved ${retrievedLabel}` : undefined}>
              <Clock className="w-5 h-5 text-sky-400" />
              <div className="leading-none">
                <span className="block text-[9px] text-text-muted uppercase tracking-wider font-semibold">Quotes As Of</span>
                <span className="font-mono text-xs font-bold text-text-bright">
                  {isLoading ? '—' : isLive && asOfLabel ? asOfLabel : 'Static sample'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Fetch-error banner — shown when the entire Yahoo Finance fetch fails */}
        {error && !isLoading && (
          <div className="mt-3 px-3 py-2 rounded text-xs text-amber-300 bg-amber-950/40 border border-amber-500/30 relative z-10 flex items-start gap-2">
            <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Per-ticker static fallback banner — shown when some tickers failed individually */}
        {!isLoading && !error && staticFallbackCount > 0 && (
          <div className="mt-3 px-3 py-2.5 rounded text-xs text-amber-200 bg-amber-950/50 border border-amber-500/40 relative z-10">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-400" />
              <div>
                <span className="font-semibold text-amber-300">
                  {staticFallbackCount} ticker{staticFallbackCount > 1 ? 's' : ''} could not be fetched from Yahoo Finance
                </span>
                {' '}— showing static sample data for:{' '}
                <span className="font-mono font-bold text-amber-400">
                  {staticFallbackTickers.join(', ')}
                </span>
                . All other companies are showing live data.
              </div>
            </div>
          </div>
        )}
      </header>

      {/* 2. DYNAMIC CONTROLS PANEL */}
      <ControlBar
        selectedCountry={selectedCountry}
        setSelectedCountry={setSelectedCountry}
        globalHigh={globalHigh}
        setGlobalHigh={setGlobalHigh}
        globalLow={globalLow}
        setGlobalLow={setGlobalLow}
        isAdvancedOpen={isAdvancedOpen}
        setIsAdvancedOpen={setIsAdvancedOpen}
        isLive={isLive}
        isLoading={isLoading}
      />

      {/* 3. ADVANCED OVERRIDES PANEL (COLLAPSIBLE) */}
      <AdvancedPanel
        overrides={overrides}
        setOverrides={setOverrides}
        globalHigh={globalHigh}
        globalLow={globalLow}
        isOpen={isAdvancedOpen}
      />

      {/* 4. CUSTOM REACT DATA TABLE */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2 text-xs text-text-muted">
            <BarChart3 className="w-3.5 h-3.5 text-sky-400" />
            <span>
              Cross-Sectional Pool: <strong className="text-text-bright">{selectedCountry}</strong> | Global Bounds:{' '}
              <strong className="text-red-400">{globalLow}%</strong> to{' '}
              <strong className="text-teal-400">{globalHigh}%</strong>
            </span>
          </div>
          <div className="text-[10px] text-text-muted font-medium bg-[#101E31] px-2 py-0.5 rounded border border-panel-border/50">
            * Click table headers to sort factor percentiles
          </div>
        </div>

        <StyleTable
          companies={processedCompanies}
          sortColumn={sortColumn}
          sortDirection={sortDirection}
          onSort={handleSort}
          isLoading={isLoading}
        />
      </div>

      {/* 5. METHODOLOGY & CLASSIFICATION LOGIC */}
      <Methodology isLive={isLive} />

      {/* FOOTER */}
      <footer className="pt-4 pb-8 border-t border-panel-border/30 flex flex-col sm:flex-row items-center justify-between text-[11px] text-text-muted gap-2">
        <p>© 2026 Institutional Equity Research. All rights reserved.</p>
        <p className="font-mono text-[10px] text-sky-400/80">
          {isLive ? 'YAHOO FINANCE (DELAYED)' : 'STATIC SAMPLE DATA'} • LOCAL FACTOR MODEL • FACTOR V4.0.2
        </p>
      </footer>

    </main>
  );
}
