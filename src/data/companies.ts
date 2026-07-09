export type Market = 'USA' | 'Germany' | 'India' | 'Europe' | 'Japan';

export interface Company {
  ticker: string;
  name: string;
  country: Market;
  metrics: {
    size: number;          // Market Cap, normalized to broad local index units
    valueGrowth: number;   // Book-to-Market Ratio (B/M)
    momentum: number;      // 12-Month Stock Return (%)
    profitability: number; // Return on Equity (%)
    investment: number;    // 1-Year Asset Growth Rate (%)
    volatility: number;    // Annualized Volatility (%)
  };
}

export interface FactorInfo {
  id: string;
  name: string;
  label: string;
  unit: string;
  description: string;
  highLabel: string;
  midLabel: string;
  lowLabel: string;
}

export const FACTORS: FactorInfo[] = [
  {
    id: 'size',
    name: 'Size',
    label: 'Market Capitalization',
    unit: 'B',
    description: 'Measures company equity value. Large Cap indicates massive market leadership, Mid Cap is moderate, Small Cap represents agile and emerging players.',
    highLabel: 'Large Cap',
    midLabel: 'Mid Cap',
    lowLabel: 'Small Cap',
  },
  {
    id: 'valueGrowth',
    name: 'Value–Growth',
    label: 'Book-to-Market Ratio (B/M)',
    unit: 'x',
    description: 'Compiles standard valuation ratios. High ratios represent Value (undervalued assets/cash flows), Low ratios indicate high-premium Growth stocks.',
    highLabel: 'Value',
    midLabel: 'Blend',
    lowLabel: 'Growth',
  },
  {
    id: 'momentum',
    name: 'Momentum',
    label: '12-Month Performance',
    unit: '%',
    description: 'Indicates recent price trend velocity. Top ranks display strong positive price momentum; bottom ranks show negative price trends.',
    highLabel: 'Positive Momentum',
    midLabel: 'Neutral',
    lowLabel: 'Negative Momentum',
  },
  {
    id: 'profitability',
    name: 'Profitability',
    label: 'Return on Equity (ROE)',
    unit: '%',
    description: 'Tracks efficiency of equity capital allocation. Ranks companies on cash-generation efficiency and high operational margin stability.',
    highLabel: 'High Profitability',
    midLabel: 'Moderate',
    lowLabel: 'Low Profitability',
  },
  {
    id: 'investment',
    name: 'Investment',
    label: 'Asset Growth Rate',
    unit: '%',
    description: 'Assesses balance sheet expansion. High expansion represents Aggressive reinvestment; low or negative expansion represents Conservative, risk-averse allocation.',
    highLabel: 'Aggressive',
    midLabel: 'Neutral',
    lowLabel: 'Conservative',
  },
  {
    id: 'volatility',
    name: 'Volatility',
    label: 'Annualized Standard Dev',
    unit: '%',
    description: 'Measures total price variance. High indicates speculative or highly sensitive stocks; Low implies stable, defensive institutional pillars.',
    highLabel: 'High Volatility',
    midLabel: 'Moderate',
    lowLabel: 'Low Volatility',
  },
];

export const COMPANIES: Company[] = [
  // Representative real equities with static sample metrics for local factor-model testing.
  // Replace these metric values with a verified data provider before using for production analysis.
  // ================= USA (20 Companies) =================
  {
    ticker: 'NVDA',
    name: 'NVIDIA Corporation',
    country: 'USA',
    metrics: { size: 3100, valueGrowth: 0.08, momentum: 182.4, profitability: 58.2, investment: 38.5, volatility: 48.2 }
  },
  {
    ticker: 'AAPL',
    name: 'Apple Inc.',
    country: 'USA',
    metrics: { size: 2950, valueGrowth: 0.15, momentum: 28.5, profitability: 160.0, investment: 12.1, volatility: 21.4 }
  },
  {
    ticker: 'MSFT',
    name: 'Microsoft Corporation',
    country: 'USA',
    metrics: { size: 3150, valueGrowth: 0.12, momentum: 34.2, profitability: 38.5, investment: 15.6, volatility: 19.8 }
  },
  {
    ticker: 'AMZN',
    name: 'Amazon.com, Inc.',
    country: 'USA',
    metrics: { size: 1920, valueGrowth: 0.18, momentum: 45.6, profitability: 20.3, investment: 10.5, volatility: 28.5 }
  },
  {
    ticker: 'GOOGL',
    name: 'Alphabet Inc.',
    country: 'USA',
    metrics: { size: 2100, valueGrowth: 0.22, momentum: 39.8, profitability: 29.1, investment: 14.8, volatility: 24.1 }
  },
  {
    ticker: 'META',
    name: 'Meta Platforms, Inc.',
    country: 'USA',
    metrics: { size: 1250, valueGrowth: 0.19, momentum: 88.3, profitability: 32.7, investment: 18.2, volatility: 34.6 }
  },
  {
    ticker: 'BRK.B',
    name: 'Berkshire Hathaway Inc.',
    country: 'USA',
    metrics: { size: 890, valueGrowth: 0.65, momentum: 18.4, profitability: 11.2, investment: 4.8, volatility: 14.2 }
  },
  {
    ticker: 'LLY',
    name: 'Eli Lilly and Company',
    country: 'USA',
    metrics: { size: 760, valueGrowth: 0.05, momentum: 94.1, profitability: 42.1, investment: 25.4, volatility: 32.1 }
  },
  {
    ticker: 'AVGO',
    name: 'Broadcom Inc.',
    country: 'USA',
    metrics: { size: 680, valueGrowth: 0.14, momentum: 78.5, profitability: 48.6, investment: 29.2, volatility: 31.0 }
  },
  {
    ticker: 'TSLA',
    name: 'Tesla, Inc.',
    country: 'USA',
    metrics: { size: 580, valueGrowth: 0.10, momentum: -8.4, profitability: 18.2, investment: 22.1, volatility: 52.6 }
  },
  {
    ticker: 'JPM',
    name: 'JPMorgan Chase & Co.',
    country: 'USA',
    metrics: { size: 560, valueGrowth: 0.72, momentum: 24.6, profitability: 16.5, investment: 5.2, volatility: 16.8 }
  },
  {
    ticker: 'UNH',
    name: 'UnitedHealth Group Inc.',
    country: 'USA',
    metrics: { size: 480, valueGrowth: 0.32, momentum: 6.2, profitability: 25.1, investment: 8.5, volatility: 18.5 }
  },
  {
    ticker: 'V',
    name: 'Visa Inc.',
    country: 'USA',
    metrics: { size: 510, valueGrowth: 0.16, momentum: 19.5, profitability: 46.8, investment: 7.2, volatility: 15.9 }
  },
  {
    ticker: 'XOM',
    name: 'Exxon Mobil Corporation',
    country: 'USA',
    metrics: { size: 460, valueGrowth: 0.85, momentum: 12.1, profitability: 19.4, investment: 3.1, volatility: 23.4 }
  },
  {
    ticker: 'MA',
    name: 'Mastercard Incorporated',
    country: 'USA',
    metrics: { size: 420, valueGrowth: 0.11, momentum: 21.3, profitability: 52.4, investment: 6.9, volatility: 17.2 }
  },
  {
    ticker: 'PG',
    name: 'Procter & Gamble Co.',
    country: 'USA',
    metrics: { size: 390, valueGrowth: 0.42, momentum: 11.5, profitability: 31.2, investment: 2.5, volatility: 13.8 }
  },
  {
    ticker: 'HD',
    name: 'Home Depot, Inc.',
    country: 'USA',
    metrics: { size: 340, valueGrowth: 0.28, momentum: 14.8, profitability: 120.0, investment: 1.8, volatility: 19.5 }
  },
  {
    ticker: 'COST',
    name: 'Costco Wholesale Corp.',
    country: 'USA',
    metrics: { size: 360, valueGrowth: 0.20, momentum: 49.2, profitability: 28.5, investment: 9.1, volatility: 18.2 }
  },
  {
    ticker: 'JNJ',
    name: 'Johnson & Johnson',
    country: 'USA',
    metrics: { size: 375, valueGrowth: 0.48, momentum: -4.2, profitability: 24.6, investment: 4.1, volatility: 15.2 }
  },
  {
    ticker: 'NFLX',
    name: 'Netflix, Inc.',
    country: 'USA',
    metrics: { size: 280, valueGrowth: 0.25, momentum: 62.4, profitability: 26.8, investment: 12.8, volatility: 36.4 }
  },

  // ================= Germany (15 Companies) =================
  {
    ticker: 'SAP',
    name: 'SAP SE',
    country: 'Germany',
    metrics: { size: 220, valueGrowth: 0.21, momentum: 48.5, profitability: 18.2, investment: 11.2, volatility: 23.5 }
  },
  {
    ticker: 'SIE',
    name: 'Siemens AG',
    country: 'Germany',
    metrics: { size: 145, valueGrowth: 0.52, momentum: 29.4, profitability: 16.4, investment: 6.8, volatility: 20.8 }
  },
  {
    ticker: 'ALV',
    name: 'Allianz SE',
    country: 'Germany',
    metrics: { size: 105, valueGrowth: 0.81, momentum: 16.2, profitability: 12.8, investment: 3.5, volatility: 15.6 }
  },
  {
    ticker: 'DTE',
    name: 'Deutsche Telekom AG',
    country: 'Germany',
    metrics: { size: 115, valueGrowth: 0.62, momentum: 19.8, profitability: 14.2, investment: 5.1, volatility: 14.8 }
  },
  {
    ticker: 'MBG',
    name: 'Mercedes-Benz Group AG',
    country: 'Germany',
    metrics: { size: 72, valueGrowth: 1.15, momentum: 4.5, profitability: 15.8, investment: 2.1, volatility: 22.4 }
  },
  {
    ticker: 'BMW',
    name: 'Bayerische Motoren Werke AG',
    country: 'Germany',
    metrics: { size: 61, valueGrowth: 1.25, momentum: 2.1, profitability: 13.9, investment: 3.2, volatility: 23.1 }
  },
  {
    ticker: 'P911',
    name: 'Porsche AG',
    country: 'Germany',
    metrics: { size: 45, valueGrowth: 0.38, momentum: -12.4, profitability: 19.5, investment: 8.4, volatility: 28.6 }
  },
  {
    ticker: 'BAS',
    name: 'BASF SE',
    country: 'Germany',
    metrics: { size: 44, valueGrowth: 0.92, momentum: -5.6, profitability: 8.5, investment: -1.2, volatility: 24.8 }
  },
  {
    ticker: 'MUV2',
    name: 'Munich Re Group',
    country: 'Germany',
    metrics: { size: 58, valueGrowth: 0.74, momentum: 32.1, profitability: 16.1, investment: 4.2, volatility: 16.5 }
  },
  {
    ticker: 'DHL',
    name: 'DHL Group',
    country: 'Germany',
    metrics: { size: 49, valueGrowth: 0.48, momentum: 8.2, profitability: 21.2, investment: 5.8, volatility: 19.1 }
  },
  {
    ticker: 'ENR',
    name: 'Siemens Energy AG',
    country: 'Germany',
    metrics: { size: 18, valueGrowth: 0.30, momentum: 124.6, profitability: -4.2, investment: 16.5, volatility: 44.5 }
  },
  {
    ticker: 'IFX',
    name: 'Infineon Technologies AG',
    country: 'Germany',
    metrics: { size: 48, valueGrowth: 0.35, momentum: -14.2, profitability: 15.1, investment: 12.4, volatility: 35.8 }
  },
  {
    ticker: 'VOW3',
    name: 'Volkswagen AG',
    country: 'Germany',
    metrics: { size: 65, valueGrowth: 1.52, momentum: -18.5, profitability: 9.8, investment: 4.8, volatility: 26.2 }
  },
  {
    ticker: 'HEN3',
    name: 'Henkel AG & Co. KGaA',
    country: 'Germany',
    metrics: { size: 33, valueGrowth: 0.58, momentum: 14.1, profitability: 11.8, investment: 1.5, volatility: 15.2 }
  },
  {
    ticker: 'BAYN',
    name: 'Bayer AG',
    country: 'Germany',
    metrics: { size: 28, valueGrowth: 1.05, momentum: -38.4, profitability: -12.4, investment: -4.5, volatility: 38.2 }
  },

  // ================= India (15 Companies) =================
  {
    ticker: 'RELIANCE',
    name: 'Reliance Industries Ltd.',
    country: 'India',
    metrics: { size: 202, valueGrowth: 0.48, momentum: 22.4, profitability: 12.1, investment: 14.5, volatility: 18.4 }
  },
  {
    ticker: 'TCS',
    name: 'Tata Consultancy Services',
    country: 'India',
    metrics: { size: 142, valueGrowth: 0.18, momentum: 15.6, profitability: 48.2, investment: 8.2, volatility: 16.1 }
  },
  {
    ticker: 'HDFCBANK',
    name: 'HDFC Bank Limited',
    country: 'India',
    metrics: { size: 125, valueGrowth: 0.55, momentum: 4.2, profitability: 16.2, investment: 18.1, volatility: 19.5 }
  },
  {
    ticker: 'INFY',
    name: 'Infosys Limited',
    country: 'India',
    metrics: { size: 78, valueGrowth: 0.22, momentum: 11.2, profitability: 31.5, investment: 9.4, volatility: 21.2 }
  },
  {
    ticker: 'ICICIBANK',
    name: 'ICICI Bank Limited',
    country: 'India',
    metrics: { size: 88, valueGrowth: 0.51, momentum: 26.8, profitability: 18.1, investment: 16.2, volatility: 20.4 }
  },
  {
    ticker: 'BHARTIARTL',
    name: 'Bharti Airtel Limited',
    country: 'India',
    metrics: { size: 82, valueGrowth: 0.35, momentum: 52.4, profitability: 15.4, investment: 11.5, volatility: 22.1 }
  },
  {
    ticker: 'SBIN',
    name: 'State Bank of India',
    country: 'India',
    metrics: { size: 74, valueGrowth: 0.88, momentum: 38.5, profitability: 14.8, investment: 10.2, volatility: 23.4 }
  },
  {
    ticker: 'ITC',
    name: 'ITC Limited',
    country: 'India',
    metrics: { size: 68, valueGrowth: 0.28, momentum: 18.2, profitability: 29.4, investment: 5.1, volatility: 15.9 }
  },
  {
    ticker: 'LICI',
    name: 'Life Insurance Corp of India',
    country: 'India',
    metrics: { size: 72, valueGrowth: 0.95, momentum: 14.1, profitability: 8.5, investment: 2.1, volatility: 24.6 }
  },
  {
    ticker: 'LT',
    name: 'Larsen & Toubro Limited',
    country: 'India',
    metrics: { size: 58, valueGrowth: 0.42, momentum: 41.2, profitability: 14.9, investment: 12.8, volatility: 21.8 }
  },
  {
    ticker: 'HINDUNILVR',
    name: 'Hindustan Unilever Ltd.',
    country: 'India',
    metrics: { size: 66, valueGrowth: 0.12, momentum: -2.4, profitability: 20.2, investment: 4.8, volatility: 16.5 }
  },
  {
    ticker: 'HCLTECH',
    name: 'HCL Technologies Ltd.',
    country: 'India',
    metrics: { size: 45, valueGrowth: 0.24, momentum: 28.6, profitability: 26.5, investment: 7.4, volatility: 19.8 }
  },
  {
    ticker: 'BAJFINANCE',
    name: 'Bajaj Finance Limited',
    country: 'India',
    metrics: { size: 52, valueGrowth: 0.19, momentum: 9.5, profitability: 22.4, investment: 24.5, volatility: 27.5 }
  },
  {
    ticker: 'SUNPHARMA',
    name: 'Sun Pharmaceutical Industries',
    country: 'India',
    metrics: { size: 42, valueGrowth: 0.38, momentum: 34.2, profitability: 16.8, investment: 9.2, volatility: 18.9 }
  },
  {
    ticker: 'M&M',
    name: 'Mahindra & Mahindra Ltd.',
    country: 'India',
    metrics: { size: 38, valueGrowth: 0.45, momentum: 68.4, profitability: 19.1, investment: 15.4, volatility: 24.2 }
  },

  // ================= Europe (15 Companies) =================
  {
    ticker: 'ASML',
    name: 'ASML Holding N.V.',
    country: 'Europe',
    metrics: { size: 340, valueGrowth: 0.18, momentum: 36.4, profitability: 64.2, investment: 18.5, volatility: 31.8 }
  },
  {
    ticker: 'NOVO.B',
    name: 'Novo Nordisk A/S',
    country: 'Europe',
    metrics: { size: 415, valueGrowth: 0.12, momentum: 42.8, profitability: 87.5, investment: 21.2, volatility: 24.6 }
  },
  {
    ticker: 'MC',
    name: 'LVMH Moet Hennessy Louis Vuitton SE',
    country: 'Europe',
    metrics: { size: 305, valueGrowth: 0.31, momentum: -6.5, profitability: 27.8, investment: 9.1, volatility: 25.4 }
  },
  {
    ticker: 'NESN',
    name: 'Nestle S.A.',
    country: 'Europe',
    metrics: { size: 255, valueGrowth: 0.42, momentum: -12.2, profitability: 29.4, investment: 4.8, volatility: 15.2 }
  },
  {
    ticker: 'ROG',
    name: 'Roche Holding AG',
    country: 'Europe',
    metrics: { size: 235, valueGrowth: 0.38, momentum: -8.4, profitability: 36.1, investment: 6.2, volatility: 17.6 }
  },
  {
    ticker: 'AZN',
    name: 'AstraZeneca PLC',
    country: 'Europe',
    metrics: { size: 245, valueGrowth: 0.24, momentum: 18.9, profitability: 21.7, investment: 13.8, volatility: 20.5 }
  },
  {
    ticker: 'SHEL',
    name: 'Shell PLC',
    country: 'Europe',
    metrics: { size: 215, valueGrowth: 0.82, momentum: 16.5, profitability: 17.4, investment: 5.6, volatility: 24.2 }
  },
  {
    ticker: 'TTE',
    name: 'TotalEnergies SE',
    country: 'Europe',
    metrics: { size: 160, valueGrowth: 0.88, momentum: 7.2, profitability: 18.9, investment: 4.1, volatility: 23.6 }
  },
  {
    ticker: 'ULVR',
    name: 'Unilever PLC',
    country: 'Europe',
    metrics: { size: 150, valueGrowth: 0.46, momentum: 12.1, profitability: 35.5, investment: 3.2, volatility: 14.8 }
  },
  {
    ticker: 'SAN',
    name: 'Sanofi S.A.',
    country: 'Europe',
    metrics: { size: 125, valueGrowth: 0.51, momentum: 4.8, profitability: 12.6, investment: 5.8, volatility: 18.2 }
  },
  {
    ticker: 'AIR',
    name: 'Airbus SE',
    country: 'Europe',
    metrics: { size: 135, valueGrowth: 0.29, momentum: 28.4, profitability: 28.2, investment: 10.5, volatility: 26.1 }
  },
  {
    ticker: 'SU',
    name: 'Schneider Electric SE',
    country: 'Europe',
    metrics: { size: 130, valueGrowth: 0.34, momentum: 31.6, profitability: 17.8, investment: 8.6, volatility: 21.4 }
  },
  {
    ticker: 'OR',
    name: "L'Oreal S.A.",
    country: 'Europe',
    metrics: { size: 195, valueGrowth: 0.21, momentum: -3.5, profitability: 22.5, investment: 7.3, volatility: 22.7 }
  },
  {
    ticker: 'RMS',
    name: 'Hermes International SCA',
    country: 'Europe',
    metrics: { size: 235, valueGrowth: 0.08, momentum: 24.2, profitability: 33.4, investment: 12.4, volatility: 27.2 }
  },
  {
    ticker: 'ADYEN',
    name: 'Adyen N.V.',
    country: 'Europe',
    metrics: { size: 45, valueGrowth: 0.09, momentum: 55.6, profitability: 23.2, investment: 19.8, volatility: 48.5 }
  },

  // ================= Japan / Nikkei (15 Companies) =================
  {
    ticker: '7203',
    name: 'Toyota Motor Corporation',
    country: 'Japan',
    metrics: { size: 380, valueGrowth: 0.78, momentum: 24.6, profitability: 15.8, investment: 8.2, volatility: 22.1 }
  },
  {
    ticker: '6758',
    name: 'Sony Group Corporation',
    country: 'Japan',
    metrics: { size: 145, valueGrowth: 0.34, momentum: 18.4, profitability: 14.2, investment: 7.6, volatility: 23.8 }
  },
  {
    ticker: '8306',
    name: 'Mitsubishi UFJ Financial Group',
    country: 'Japan',
    metrics: { size: 125, valueGrowth: 0.92, momentum: 36.8, profitability: 8.4, investment: 5.1, volatility: 21.5 }
  },
  {
    ticker: '8035',
    name: 'Tokyo Electron Limited',
    country: 'Japan',
    metrics: { size: 115, valueGrowth: 0.16, momentum: 68.5, profitability: 31.4, investment: 22.6, volatility: 42.4 }
  },
  {
    ticker: '6861',
    name: 'Keyence Corporation',
    country: 'Japan',
    metrics: { size: 110, valueGrowth: 0.10, momentum: 14.2, profitability: 51.8, investment: 6.8, volatility: 28.5 }
  },
  {
    ticker: '9984',
    name: 'SoftBank Group Corp.',
    country: 'Japan',
    metrics: { size: 95, valueGrowth: 0.22, momentum: 41.5, profitability: -3.2, investment: 26.4, volatility: 46.2 }
  },
  {
    ticker: '6098',
    name: 'Recruit Holdings Co., Ltd.',
    country: 'Japan',
    metrics: { size: 90, valueGrowth: 0.18, momentum: 32.1, profitability: 19.8, investment: 12.8, volatility: 30.5 }
  },
  {
    ticker: '9432',
    name: 'NTT, Inc.',
    country: 'Japan',
    metrics: { size: 100, valueGrowth: 0.66, momentum: -4.8, profitability: 13.5, investment: 3.8, volatility: 13.9 }
  },
  {
    ticker: '4063',
    name: 'Shin-Etsu Chemical Co., Ltd.',
    country: 'Japan',
    metrics: { size: 82, valueGrowth: 0.28, momentum: 17.7, profitability: 17.9, investment: 7.2, volatility: 25.2 }
  },
  {
    ticker: '8058',
    name: 'Mitsubishi Corporation',
    country: 'Japan',
    metrics: { size: 88, valueGrowth: 0.84, momentum: 21.2, profitability: 12.4, investment: 4.5, volatility: 20.2 }
  },
  {
    ticker: '6501',
    name: 'Hitachi, Ltd.',
    country: 'Japan',
    metrics: { size: 76, valueGrowth: 0.45, momentum: 74.8, profitability: 11.8, investment: 9.7, volatility: 27.4 }
  },
  {
    ticker: '9983',
    name: 'Fast Retailing Co., Ltd.',
    country: 'Japan',
    metrics: { size: 92, valueGrowth: 0.19, momentum: 28.6, profitability: 20.1, investment: 11.2, volatility: 29.6 }
  },
  {
    ticker: '7974',
    name: 'Nintendo Co., Ltd.',
    country: 'Japan',
    metrics: { size: 70, valueGrowth: 0.31, momentum: 9.4, profitability: 22.8, investment: 4.2, volatility: 24.1 }
  },
  {
    ticker: '4519',
    name: 'Chugai Pharmaceutical Co., Ltd.',
    country: 'Japan',
    metrics: { size: 62, valueGrowth: 0.14, momentum: 46.2, profitability: 30.5, investment: 9.4, volatility: 26.5 }
  },
  {
    ticker: '2914',
    name: 'Japan Tobacco Inc.',
    country: 'Japan',
    metrics: { size: 58, valueGrowth: 0.71, momentum: 12.5, profitability: 14.9, investment: 1.9, volatility: 16.8 }
  }
];
