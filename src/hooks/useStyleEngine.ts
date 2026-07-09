import { useMemo } from 'react';
import { Company, FACTORS, Market } from '../data/companies';

export interface ProcessedCell {
  factorId: string;
  percentile: number;
  rawValue: number;
  bucket: string;
  bucketType: 'high' | 'mid' | 'low';
}

export interface ProcessedCompany {
  ticker: string;
  name: string;
  country: Market;
  cells: Record<string, ProcessedCell>;
}

export interface Thresholds {
  high: number;
  low: number;
}

export type SortColumn = 'company' | 'size' | 'valueGrowth' | 'momentum' | 'profitability' | 'investment' | 'volatility';
export type SortDirection = 'asc' | 'desc';

interface UseStyleEngineParams {
  selectedCountry: Market;
  companies: Company[];       // live or static companies for the selected market
  globalHigh: number;
  globalLow: number;
  overrides: Record<string, Thresholds>;
  sortColumn: SortColumn;
  sortDirection: SortDirection;
}

export function useStyleEngine({
  selectedCountry,
  companies,
  globalHigh,
  globalLow,
  overrides,
  sortColumn,
  sortDirection,
}: UseStyleEngineParams) {
  return useMemo(() => {
    // 1. Use the companies array passed in (live or static, already filtered by market)
    const countryCompanies = companies.filter(c => c.country === selectedCountry);
    const N = countryCompanies.length;

    if (N === 0) return [];

    // 2. Compute cross-sectional percentiles for each factor
    // We want to map each company to their percentile for each of the 6 factors.
    // For each factor, we sort the companies ascending by raw value, and calculate percentile based on index.
    
    // Initialize map of: Ticker -> FactorId -> { percentile, rawValue }
    const companyFactorPercentiles: Record<string, Record<string, { percentile: number; raw: number }>> = {};
    countryCompanies.forEach(c => {
      companyFactorPercentiles[c.ticker] = {};
    });

    FACTORS.forEach(factor => {
      const factorId = factor.id;
      
      // Sort by the raw metric value ascending
      const sortedByFactor = [...countryCompanies].sort((a, b) => {
        const valA = a.metrics[factorId as keyof typeof a.metrics] || 0;
        const valB = b.metrics[factorId as keyof typeof b.metrics] || 0;
        return valA - valB;
      });

      sortedByFactor.forEach((company, index) => {
        // Index-based percentile ranking: 0% to 100%
        // If there's only 1 company, set percentile to 50
        const percentile = N > 1 ? Math.round((index / (N - 1)) * 100) : 50;
        const raw = company.metrics[factorId as keyof typeof company.metrics] || 0;
        
        companyFactorPercentiles[company.ticker][factorId] = {
          percentile,
          raw,
        };
      });
    });

    // 3. Construct ProcessedCompany objects with dynamic buckets
    const processedList: ProcessedCompany[] = countryCompanies.map(company => {
      const cells: Record<string, ProcessedCell> = {};

      FACTORS.forEach(factor => {
        const factorId = factor.id;
        const { percentile, raw } = companyFactorPercentiles[company.ticker][factorId];

        // Resolve active thresholds for this factor
        const activeThresholds = overrides[factorId] || { high: globalHigh, low: globalLow };
        const { high, low } = activeThresholds;

        // Classify into bucket based on percentile ranking
        let bucket = '';
        let bucketType: 'high' | 'mid' | 'low' = 'mid';

        if (percentile >= high) {
          bucket = factor.highLabel;
          bucketType = 'high';
        } else if (percentile <= low) {
          bucket = factor.lowLabel;
          bucketType = 'low';
        } else {
          bucket = factor.midLabel;
          bucketType = 'mid';
        }

        cells[factorId] = {
          factorId,
          percentile,
          rawValue: raw,
          bucket,
          bucketType,
        };
      });

      return {
        ticker: company.ticker,
        name: company.name,
        country: company.country,
        cells,
      };
    });

    // 4. Apply sorting
    processedList.sort((a, b) => {
      let comparison = 0;

      if (sortColumn === 'company') {
        // Sort by ticker first, then name
        comparison = a.ticker.localeCompare(b.ticker);
      } else {
        // Sort by factor percentile rank
        const valA = a.cells[sortColumn]?.percentile ?? 0;
        const valB = b.cells[sortColumn]?.percentile ?? 0;
        
        if (valA !== valB) {
          comparison = valA - valB;
        } else {
          // Sub-sort by ticker to keep it stable
          comparison = a.ticker.localeCompare(b.ticker);
        }
      }

      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return processedList;
  }, [selectedCountry, companies, globalHigh, globalLow, overrides, sortColumn, sortDirection]);
}
