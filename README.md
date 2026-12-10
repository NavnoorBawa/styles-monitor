# Global Equity Style Classification Engine

A Next.js app that classifies large-cap equities in five regional pools (USA, Germany, India, STOXX Europe 50, Nikkei 225) into Size, Value-Growth, Momentum, Profitability, Investment, and Volatility buckets using cross-sectional percentiles.

## Data

- `/api/market-data?market=USA|Germany|India|Europe|Japan` fetches Yahoo Finance at request time (no API key): `quoteSummary` for size, P/B, ROE, 52-week range and quote time, `chart` for 12-month momentum, and `fundamentalsTimeSeries` for year-over-year asset growth. Responses are cached in memory for 5 minutes per market.
- The page re-fetches every 5 minutes while open and shows a **Quotes As Of** time taken from the latest Yahoo `regularMarketTime` in the returned data, in the viewer's time zone. Hovering it shows when the server retrieved the data.
- Any metric or ticker Yahoo cannot supply falls back to the static sample values in `src/data/companies.ts`; the page labels those tickers and shows "Static sample" instead of an as-of time when no live quote is available.
- Yahoo Finance data is delayed and unofficial. Not investment advice.

## Development

Requires Node.js 22 and npm.

```bash
npm ci
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck
npm run build
```

GitHub Actions (`.github/workflows/ci.yml`) runs install, lint, type-check, a production-dependency audit, and the production build on every push to `master` and every pull request. Vercel installs with `npm ci` from the committed lockfile.
