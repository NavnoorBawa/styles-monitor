'use client';

import { Globe, Settings } from 'lucide-react';
import { Market } from '../data/companies';

interface ControlBarProps {
  selectedCountry: Market;
  setSelectedCountry: (country: Market) => void;
  globalHigh: number;
  setGlobalHigh: (val: number) => void;
  globalLow: number;
  setGlobalLow: (val: number) => void;
  isAdvancedOpen: boolean;
  setIsAdvancedOpen: (val: boolean) => void;
  isLive: boolean;
  isLoading: boolean;
}

export default function ControlBar({
  selectedCountry,
  setSelectedCountry,
  globalHigh,
  setGlobalHigh,
  globalLow,
  setGlobalLow,
  isAdvancedOpen,
  setIsAdvancedOpen,
  isLive,
  isLoading,
}: ControlBarProps) {

  // Safeguards to maintain low < high
  const handleLowChange = (val: number) => {
    setGlobalLow(val);
    if (val >= globalHigh) {
      setGlobalHigh(Math.min(val + 1, 100));
    }
  };

  const handleHighChange = (val: number) => {
    setGlobalHigh(val);
    if (val <= globalLow) {
      setGlobalLow(Math.max(val - 1, 0));
    }
  };

  return (
    <div className="flex flex-col gap-4 p-5 bg-panel-bg border border-panel-border rounded-lg shadow-xl">
      <div className="flex items-center justify-between flex-wrap gap-4" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        
        {/* LEFT: Market Selector */}
        <div className="flex items-center gap-3">
          <div className="p-2 rounded bg-[#101E31] border border-panel-border/70 text-sky-400">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <label htmlFor="country-select" className="flex items-center gap-1.5 text-[11px] text-text-muted font-medium uppercase tracking-wider">
              Selected Market
              {/* Live data pulse indicator */}
              {isLoading && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-950/60 border border-amber-500/40 text-amber-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                  FETCHING
                </span>
              )}
              {!isLoading && isLive && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-950/60 border border-emerald-500/40 text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_4px_rgba(52,211,153,0.8)]" />
                  LIVE
                </span>
              )}
              {!isLoading && !isLive && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-slate-800/60 border border-slate-600/40 text-slate-400">
                  SAMPLE
                </span>
              )}
            </label>
            <select
              id="country-select"
              value={selectedCountry}
              onChange={(e) => setSelectedCountry(e.target.value as Market)}
              className="mt-0.5 block w-44 bg-[#0B1320] border border-panel-border text-text-bright rounded py-1 px-2.5 text-sm focus:outline-none focus:border-sky-500/80 transition-colors cursor-pointer"
            >
              <option value="USA">USA Equities</option>
              <option value="Germany">Germany Equities</option>
              <option value="India">India Equities</option>
              <option value="Europe">STOXX Europe 50</option>
              <option value="Japan">Nikkei 225</option>
            </select>
          </div>
        </div>

        {/* CENTER: Global Threshold Sliders */}
        <div className="flex items-center gap-8 flex-wrap">
          {/* Global Low Slider */}
          <div className="flex items-center gap-3 bg-[#0B1320]/60 px-4 py-2 rounded-md border border-panel-border/40">
            <div>
              <span className="block text-[10px] text-text-muted uppercase tracking-wider font-semibold">Global Low Cap</span>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="range"
                  min="0"
                  max="99"
                  value={globalLow}
                  onChange={(e) => handleLowChange(Number(e.target.value))}
                  className="w-28 cursor-pointer accent-sky-400"
                />
                <span className="font-mono text-xs font-bold text-red-400 w-8 text-right bg-[#101E31] py-0.5 px-1.5 rounded">
                  {globalLow}%
                </span>
              </div>
            </div>
          </div>

          {/* Global High Slider */}
          <div className="flex items-center gap-3 bg-[#0B1320]/60 px-4 py-2 rounded-md border border-panel-border/40">
            <div>
              <span className="block text-[10px] text-text-muted uppercase tracking-wider font-semibold">Global High Cap</span>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={globalHigh}
                  onChange={(e) => handleHighChange(Number(e.target.value))}
                  className="w-28 cursor-pointer accent-sky-400"
                />
                <span className="font-mono text-xs font-bold text-teal-400 w-8 text-right bg-[#101E31] py-0.5 px-1.5 rounded">
                  {globalHigh}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Advanced Configuration Toggle */}
        <button
          onClick={() => setIsAdvancedOpen(!isAdvancedOpen)}
          className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-semibold uppercase tracking-wider transition-all duration-200 border focus:outline-none ${
            isAdvancedOpen
              ? 'bg-[#1D324F] text-sky-400 border-sky-500/50 shadow-[0_0_12px_rgba(56,189,248,0.15)]'
              : 'bg-[#101E31] text-text-muted border-panel-border hover:text-text-bright hover:bg-[#122339] hover:border-panel-border/80'
          }`}
        >
          <Settings className={`w-4 h-4 transition-transform duration-300 ${isAdvancedOpen ? 'rotate-90' : ''}`} />
          <span>Advanced Overrides</span>
        </button>

      </div>
    </div>
  );
}
