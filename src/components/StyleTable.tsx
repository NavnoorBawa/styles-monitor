'use client';

import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { FACTORS } from '../data/companies';
import { ProcessedCompany, SortColumn, SortDirection } from '../hooks/useStyleEngine';

interface StyleTableProps {
  companies: ProcessedCompany[];
  sortColumn: SortColumn;
  sortDirection: SortDirection;
  onSort: (column: SortColumn) => void;
  isLoading?: boolean;
}

export default function StyleTable({
  companies,
  sortColumn,
  sortDirection,
  onSort,
  isLoading = false,
}: StyleTableProps) {
  
  const renderSortIcon = (column: SortColumn) => {
    if (sortColumn !== column) {
      return <ArrowUpDown className="w-3.5 h-3.5 opacity-30 group-hover:opacity-75 transition-opacity" />;
    }
    return sortDirection === 'asc' 
      ? <ArrowUp className="w-3.5 h-3.5 text-sky-400" />
      : <ArrowDown className="w-3.5 h-3.5 text-sky-400" />;
  };

  return (
    <div className="bg-panel-bg border border-panel-border rounded-lg shadow-2xl overflow-hidden">
      
      {/* Scrollable Container */}
      <div className="overflow-x-auto w-full relative">
        <table className="w-full text-left border-collapse table-fixed select-none">
          <thead>
            <tr className="bg-[#0B1320]/90 border-b border-panel-border text-text-bright text-xs font-semibold h-[36px]">
              
              {/* Sticky Company Header */}
              <th
                onClick={() => onSort('company')}
                className="sticky left-0 bg-[#0B1320] z-20 px-4 border-r border-panel-border cursor-pointer group hover:bg-[#121F33] transition-colors w-[220px]"
              >
                <div className="flex items-center justify-between">
                  <span className="uppercase tracking-wider">Company</span>
                  {renderSortIcon('company')}
                </div>
              </th>

              {/* Dynamic Factor Headers */}
              {FACTORS.map((factor) => {
                const columnId = factor.id as SortColumn;
                return (
                  <th
                    key={factor.id}
                    onClick={() => onSort(columnId)}
                    className="px-4 border-b border-panel-border/60 cursor-pointer group hover:bg-[#121F33] transition-colors w-[150px]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="uppercase tracking-wider truncate" title={factor.label}>
                        {factor.name}
                      </span>
                      {renderSortIcon(columnId)}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          
          <tbody className="divide-y divide-panel-border/30">
            {isLoading ? (
              // Skeleton loading rows
              Array.from({ length: 8 }).map((_, i) => (
                <tr key={i} className="h-[36px] bg-[#0C1625]">
                  <td className="sticky left-0 bg-[#0C1625] z-10 px-4 border-r border-panel-border/70">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-10 bg-[#1a2d45] rounded animate-pulse" />
                      <div className="h-2.5 w-24 bg-[#142035] rounded animate-pulse" />
                    </div>
                  </td>
                  {FACTORS.map((f) => (
                    <td key={f.id} className="px-4 border-b border-panel-border/30">
                      <div className="flex flex-col gap-1">
                        <div className="h-3 w-8 bg-[#1a2d45] rounded animate-pulse" />
                        <div className="h-2 w-14 bg-[#142035] rounded animate-pulse" />
                      </div>
                    </td>
                  ))}
                </tr>
              ))
            ) : companies.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-text-muted text-sm bg-panel-bg">
                  No equities found matching active parameters.
                </td>
              </tr>
            ) : (
              companies.map((company) => (
                <tr
                  key={company.ticker}
                  className="table-row-hover h-[36px] bg-[#0C1625] transition-colors"
                >
                  {/* STICKY COMPANY COLUMN */}
                  <td
                    className="sticky left-0 bg-[#0C1625] z-10 px-4 border-r border-panel-border/70 transition-colors"
                    style={{ position: 'sticky', left: 0 }}
                  >
                    <div className="flex items-baseline gap-2 leading-none">
                      <span className="font-mono font-bold text-xs text-text-bright tracking-wide">
                        {company.ticker}
                      </span>
                      <span className="text-[10px] text-text-muted truncate max-w-[130px]" title={company.name}>
                        {company.name}
                      </span>
                    </div>
                  </td>

                  {/* FACTOR CELLS */}
                  {FACTORS.map((factor) => {
                    const cell = company.cells[factor.id];
                    if (!cell) return null;

                    let cellStyle = 'bg-transparent border-panel-border/20';
                    let textStyle = 'text-text-muted';
                    let labelStyle = 'text-text-muted/60';

                    if (cell.bucketType === 'high') {
                      cellStyle = 'bg-[rgba(20,184,166,0.12)] border-l-2 border-teal-500/40';
                      textStyle = 'text-teal-400';
                      labelStyle = 'text-teal-500/80';
                    } else if (cell.bucketType === 'mid') {
                      cellStyle = 'bg-[rgba(245,158,11,0.06)] border-l-2 border-amber-500/30';
                      textStyle = 'text-amber-400';
                      labelStyle = 'text-amber-500/80';
                    } else if (cell.bucketType === 'low') {
                      cellStyle = 'bg-[rgba(239,68,68,0.12)] border-l-2 border-red-500/40';
                      textStyle = 'text-red-400';
                      labelStyle = 'text-red-500/80';
                    }

                    return (
                      <td
                        key={factor.id}
                        className={`px-4 border-b border-panel-border/30 font-mono transition-all duration-150 ${cellStyle}`}
                        title={`${factor.label}: ${cell.rawValue}${factor.unit}`}
                      >
                        <div className="flex flex-col justify-center leading-none">
                          <span className={`font-bold text-xs ${textStyle}`}>
                            {cell.percentile}%
                          </span>
                          <span className={`text-[8.5px] mt-0.5 tracking-tight font-sans font-medium truncate ${labelStyle}`}>
                            {cell.bucket}
                          </span>
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      
      {/* Dense Table Footer Summary */}
      <div className="bg-[#0B1320] border-t border-panel-border px-4 py-2 flex items-center justify-between text-[10px] text-text-muted">
        <div>
          Showing <span className="text-text-bright font-semibold">{companies.length}</span> equities
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-teal-500/80" />
            <span>High Tint</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500/80" />
            <span>Mid Tint</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-500/80" />
            <span>Low Tint</span>
          </div>
        </div>
      </div>

    </div>
  );
}
