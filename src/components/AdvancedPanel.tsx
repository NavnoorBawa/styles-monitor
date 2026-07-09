'use client';

import { Sliders, RefreshCw, AlertCircle } from 'lucide-react';
import { FACTORS } from '../data/companies';

interface Threshold {
  high: number;
  low: number;
}

interface AdvancedPanelProps {
  overrides: Record<string, Threshold>;
  setOverrides: React.Dispatch<React.SetStateAction<Record<string, Threshold>>>;
  globalHigh: number;
  globalLow: number;
  isOpen: boolean;
}

export default function AdvancedPanel({
  overrides,
  setOverrides,
  globalHigh,
  globalLow,
  isOpen,
}: AdvancedPanelProps) {
  if (!isOpen) return null;

  const handleToggleOverride = (factorId: string, checked: boolean) => {
    setOverrides((prev) => {
      const next = { ...prev };
      if (checked) {
        // Initialize with current global values
        next[factorId] = { high: globalHigh, low: globalLow };
      } else {
        delete next[factorId];
      }
      return next;
    });
  };

  const handleFactorLowChange = (factorId: string, val: number) => {
    setOverrides((prev) => {
      const current = prev[factorId] || { high: globalHigh, low: globalLow };
      const nextLow = val;
      const nextHigh = current.high <= nextLow ? Math.min(nextLow + 1, 100) : current.high;
      return {
        ...prev,
        [factorId]: { high: nextHigh, low: nextLow },
      };
    });
  };

  const handleFactorHighChange = (factorId: string, val: number) => {
    setOverrides((prev) => {
      const current = prev[factorId] || { high: globalHigh, low: globalLow };
      const nextHigh = val;
      const nextLow = current.low >= nextHigh ? Math.max(nextHigh - 1, 0) : current.low;
      return {
        ...prev,
        [factorId]: { high: nextHigh, low: nextLow },
      };
    });
  };

  const handleResetAll = () => {
    setOverrides({});
  };

  return (
    <div className="bg-panel-bg border border-panel-border rounded-lg p-6 shadow-2xl transition-all duration-300 animate-fadeIn space-y-6">
      
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-panel-border/60 pb-3">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-sky-400" />
          <h3 className="font-semibold text-text-bright text-sm uppercase tracking-wider">
            Factor Dimension Threshold Overrides
          </h3>
        </div>
        <button
          onClick={handleResetAll}
          className="flex items-center gap-1.5 px-3 py-1 bg-[#101E31] border border-panel-border/80 hover:bg-[#1C2C46] text-text-muted hover:text-sky-300 rounded text-xs font-semibold uppercase tracking-wider transition-colors focus:outline-none"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reset All</span>
        </button>
      </div>

      <div className="flex items-start gap-2 bg-[#121F33]/40 border border-panel-border/30 rounded p-3 text-xs text-text-muted">
        <AlertCircle className="w-4.5 h-4.5 text-sky-400 shrink-0 mt-0.5" />
        <p>
          Enabling custom thresholds overrides the global High ({globalHigh}%) and Low ({globalLow}%) sliders for that specific factor.
          Ranks will recalculate cross-sectionally using these custom bounds.
        </p>
      </div>

      {/* Grid of Factors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
        {FACTORS.map((factor) => {
          const isOverridden = !!overrides[factor.id];
          const activeHigh = isOverridden ? overrides[factor.id].high : globalHigh;
          const activeLow = isOverridden ? overrides[factor.id].low : globalLow;

          return (
            <div
              key={factor.id}
              className={`p-4 rounded-lg border transition-all duration-200 ${
                isOverridden
                  ? 'bg-[#101E31]/70 border-sky-500/20'
                  : 'bg-[#0B1320]/40 border-panel-border/40 opacity-75'
              }`}
            >
              {/* Factor Title & Toggle */}
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="font-semibold text-text-bright text-sm block leading-snug">
                    {factor.name}
                  </span>
                  <span className="text-[10px] text-text-muted block mt-0.5 font-medium">
                    {factor.label}
                  </span>
                </div>
                
                {/* Override Switch */}
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isOverridden}
                    onChange={(e) => handleToggleOverride(factor.id, e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-[#0B1320] border border-panel-border rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-text-muted peer-checked:after:bg-sky-400 after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:border-sky-500/50 peer-checked:bg-[#1D324F]"></div>
                  <span className="ml-2 font-mono text-[10px] text-text-muted uppercase tracking-wider font-semibold w-8">
                    {isOverridden ? 'ON' : 'OFF'}
                  </span>
                </label>
              </div>

              {/* Sliders Container */}
              <div className="space-y-3 mt-4">
                
                {/* Custom Low Slider */}
                <div className="flex items-center justify-between gap-4">
                  <div className="w-12">
                    <span className="text-[10px] text-text-muted uppercase font-semibold">Low limit</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="99"
                    disabled={!isOverridden}
                    value={activeLow}
                    onChange={(e) => handleFactorLowChange(factor.id, Number(e.target.value))}
                    className={`flex-grow cursor-pointer ${!isOverridden ? 'cursor-not-allowed opacity-40' : ''}`}
                  />
                  <span
                    className={`font-mono text-xs font-bold text-right w-8 py-0.5 px-1.5 rounded ${
                      isOverridden ? 'bg-[#0B1320] text-red-400' : 'bg-transparent text-text-muted/60'
                    }`}
                  >
                    {activeLow}%
                  </span>
                </div>

                {/* Custom High Slider */}
                <div className="flex items-center justify-between gap-4">
                  <div className="w-12">
                    <span className="text-[10px] text-text-muted uppercase font-semibold">High limit</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="100"
                    disabled={!isOverridden}
                    value={activeHigh}
                    onChange={(e) => handleFactorHighChange(factor.id, Number(e.target.value))}
                    className={`flex-grow cursor-pointer ${!isOverridden ? 'cursor-not-allowed opacity-40' : ''}`}
                  />
                  <span
                    className={`font-mono text-xs font-bold text-right w-8 py-0.5 px-1.5 rounded ${
                      isOverridden ? 'bg-[#0B1320] text-teal-400' : 'bg-transparent text-text-muted/60'
                    }`}
                  >
                    {activeHigh}%
                  </span>
                </div>

              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
