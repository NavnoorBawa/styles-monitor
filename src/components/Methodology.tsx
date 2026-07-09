'use client';

import { useState } from 'react';
import { ChevronDown, BookOpen, Percent, Scale, Info, Database } from 'lucide-react';
import { FACTORS } from '../data/companies';

export default function Methodology({ isLive = false }: { isLive?: boolean }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section className="bg-panel-bg border border-panel-border rounded-lg overflow-hidden transition-all duration-300 shadow-xl">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-4 flex items-center justify-between text-left focus:outline-none hover:bg-[#121F33] transition-colors group"
      >
        <div className="flex items-center gap-3">
          <BookOpen className="w-5 h-5 text-sky-400 group-hover:scale-115 transition-transform" />
          <div>
            <h3 className="font-semibold text-text-bright text-base leading-snug">Methodology & Classification Logic</h3>
            <p className="text-xs text-text-muted mt-0.5">Learn about cross-sectional scoring, percentile ranks, and style classification rules.</p>
          </div>
        </div>
        <ChevronDown
          className={`w-5 h-5 text-text-muted transition-transform duration-300 ${
            isOpen ? 'rotate-180 text-sky-400' : ''
          }`}
        />
      </button>

      <div
        className={`transition-all duration-500 ease-in-out overflow-hidden ${
          isOpen ? 'max-h-[1200px] opacity-100 border-t border-panel-border/80' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="p-6 space-y-6 text-sm text-text-muted leading-relaxed">
          <div className="flex items-start gap-2 bg-[#121F33]/40 border border-panel-border/30 rounded p-3 text-xs text-text-muted">
            <Database className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
            <p>
              {isLive ? (
                <>
                  <span className="text-emerald-400 font-semibold">Live data mode:</span> factor metrics are fetched in real-time from Yahoo Finance (unofficial/delayed API).
                  Volatility uses the Parkinson (1980) log-range estimator from the 52-week High/Low.
                  Investment uses year-over-year total asset growth from Yahoo Finance balance sheet history.
                  Company names and tickers are real; values may differ from other providers. Not investment advice.
                </>
              ) : (
                <>
                  <span className="text-amber-400 font-semibold">Sample data mode:</span> company names and tickers are representative real equities, while the displayed factor metrics are static sample values for model testing.
                  This screen is not connected to a live market data feed.
                </>
              )}
            </p>
          </div>

          {/* Concept Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2 font-medium text-text-bright">
                <Percent className="w-4 h-4 text-emerald-400" />
                <span>Cross-Sectional Percentile Model</span>
              </div>
              <p className="text-xs">
                Unlike absolute score ranges, our engine ranks metrics <strong className="text-text-bright">cross-sectionally</strong>. 
                This means companies are evaluated relative to peers in the <strong className="text-text-bright">same selected market only</strong>. 
                For USA, Germany, India, Europe, and Japan/Nikkei, the scores for each style factor (e.g. Size, Profitability) are calculated independently, 
                making the metrics local-neutral and enabling seamless comparisons of the top leaders in each economy.
              </p>
              <div className="bg-[#0B1320] p-3 rounded border border-panel-border/50 font-mono text-[11px] text-sky-300 leading-normal">
                <div className="text-text-muted font-sans text-xs mb-1 font-semibold">Percentile Formula:</div>
                Percentile = Math.round((Index / (N - 1)) * 100)
                <div className="text-[10px] text-text-muted mt-1">
                  Where: <br />
                  • Index = 0-based position in sorted ascending peer list<br />
                  • N = Total number of active companies in country
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-2 font-medium text-text-bright">
                <Scale className="w-4 h-4 text-amber-400" />
                <span>Dynamic Threshold Categorization</span>
              </div>
              <p className="text-xs">
                Classification depends on the calculated <strong className="text-text-bright">Percentile</strong> versus the active 
                Low and High thresholds (configured globally or customized per dimension in the Advanced overrides panel):
              </p>
              <ul className="space-y-2 mt-2 text-xs">
                <li className="flex items-start gap-2">
                  <span className="inline-block w-2 h-2 rounded-full bg-teal-500 mt-1.5 shrink-0" />
                  <span>
                    <strong className="text-[#2dd4bf]">High Bucket (≥ High Threshold)</strong>: Displays as Teal. Represents sector leaders (e.g. Large Cap, Value, Positive Momentum, Conservative asset growth).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="inline-block w-2 h-2 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                  <span>
                    <strong className="text-[#fbbf24]">Mid Bucket (Between Low & High)</strong>: Displays as Amber. Represents standard balanced features (e.g. Mid Cap, Blend value, Neutral momentum, Moderate risk).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="inline-block w-2 h-2 rounded-full bg-red-500 mt-1.5 shrink-0" />
                  <span>
                    <strong className="text-[#f87171]">Low Bucket (≤ Low Threshold)</strong>: Displays as Maroon. Represents emergent or reverse qualities (e.g. Small Cap, Growth multipliers, Negative momentum, Aggressive reinvestment).
                  </span>
                </li>
              </ul>
            </div>
          </div>

          {/* Factors Table */}
          <div className="pt-4 border-t border-panel-border/40">
            <h4 className="font-semibold text-text-bright mb-3 flex items-center gap-1.5">
              <Info className="w-4 h-4 text-sky-400" />
              <span>Factor Definition & Classification Rules</span>
            </h4>
            <div className="overflow-x-auto border border-panel-border/60 rounded">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#0B1320] border-b border-panel-border/80 text-text-bright font-medium">
                    <th className="py-2 px-3">Style Factor</th>
                    <th className="py-2 px-3">Raw Metric</th>
                    <th className="py-2 px-3">Low Classification (≤ Low)</th>
                    <th className="py-2 px-3">Mid Classification (Else)</th>
                    <th className="py-2 px-3">High Classification (≥ High)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-panel-border/30">
                  {FACTORS.map((factor) => (
                    <tr key={factor.id} className="hover:bg-[#121F33]/50 transition-colors">
                      <td className="py-2 px-3 font-semibold text-text-bright">{factor.name}</td>
                      <td className="py-2 px-3 text-text-muted">
                        {factor.id === 'volatility'
                          ? 'Parkinson Estimator: ln(52wkH/52wkL) / 2√(ln4) — annualised (%)'
                          : factor.id === 'investment'
                          ? 'YoY Total Asset Growth Rate from Balance Sheet (%)'
                          : `${factor.label} (${factor.unit})`}
                      </td>
                      <td className="py-2 px-3 text-[#f87171]">{factor.lowLabel}</td>
                      <td className="py-2 px-3 text-[#fbbf24]">{factor.midLabel}</td>
                      <td className="py-2 px-3 text-[#2dd4bf]">{factor.highLabel}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
