# Global Index Trends Service Design

Date: 2026-06-18

## Purpose

Build a deployable Python service that lets a user compare major global equity index trends in one normalized chart. The service is intended to run on a Linode server reachable over SSH.

## Product Scope

The first version provides a browser page where the user can:

- Select multiple major country or region equity indices.
- Select a time span such as `1M`, `3M`, `6M`, `YTD`, `1Y`, `3Y`, `5Y`, or `MAX`.
- View all selected indices on one chart after normalization.
- Refresh the chart to retrieve the latest available data from the configured data source.

"Real time" for the first version means the service retrieves the latest available data from a free/public market data source on request, with caching to avoid excessive repeated requests. This is not exchange-grade tick-by-tick real-time data.

## Initial Index Universe

The first version will ship with a configurable index list covering:

- United States: S&P 500, Nasdaq 100, Dow Jones Industrial Average
- United Kingdom: FTSE 100
- Germany: DAX
- France: CAC 40
- Japan: Nikkei 225
- Hong Kong: Hang Seng Index
- Mainland China: Shanghai Composite, Shenzhen Component
- India: Nifty 50

The list must live in a configuration file so later additions do not require changes to core data-fetching or charting logic.

## Recommended Approach

Use FastAPI as the Python web service. The same service will expose JSON API endpoints and serve a lightweight static frontend. The backend owns data fetching, time-window selection, and normalization. The frontend owns user controls and chart rendering.

This keeps the first version small enough to deploy quickly while preserving a clean boundary for future data-source replacement.

## Architecture

The service is split into these modules:

1. Configuration
   - Reads the index universe from a checked-in config file.
   - Defines each index by stable internal id, display name, country or region, and provider symbol.

2. Market Data Provider
   - Provides a small interface for fetching historical close prices for one index over a requested time span.
   - First implementation uses a free/public data source suitable for an MVP, such as yfinance/Yahoo Finance data.
   - The provider interface must allow a later paid API provider to be added without changing API route or frontend contracts.

3. Normalization
   - Aligns each selected series by date.
   - Removes invalid or missing close values.
   - Normalizes each series so its first valid close in the selected time span equals `100`.
   - Returns normalized values and raw close values so the frontend can display meaningful hover details.

4. API Layer
   - `GET /api/indices` returns the configured index universe.
   - `GET /api/trends` accepts selected index ids and a time span, then returns normalized trend data.
   - API errors use clear status codes and response bodies suitable for display in the UI.

5. Web UI
   - Served by FastAPI as static assets.
   - Provides multi-select index controls, time-span controls, refresh action, and one normalized line chart.
   - Uses a browser chart library such as Plotly.js or ECharts.

6. Deployment
   - Dockerfile builds the Python service.
   - Docker Compose runs the service on the Linode server.
   - Environment variables are reserved for future provider API keys, but the first version does not require one.

## Data Flow

1. Browser loads the UI from the FastAPI service.
2. UI calls `GET /api/indices` and renders available index choices.
3. User selects indices and a time span.
4. UI calls `GET /api/trends`.
5. API validates requested index ids and time span.
6. Backend fetches or reuses cached price data.
7. Backend normalizes all valid series to a starting value of `100`.
8. UI renders the returned data as comparable trend lines.

## Caching

The first version should use a simple server-side cache with a short time-to-live. The cache key should include provider symbol and time span. This protects the free data source from repeated requests when the user refreshes or changes selections frequently.

The cache can start as in-process memory. A persistent cache or database is out of scope for the first version.

## Error Handling

The service must handle:

- Unknown index ids.
- Unsupported time spans.
- Provider failures or rate limits.
- Empty data for one or more selected indices.
- Partial failures where one selected index fails but others succeed.

For partial failures, the API should return successful series plus warnings for failed series. The UI should show the chart when at least one series is available and display warnings near the chart.

## Testing

The first version should include focused Python tests for:

- Index configuration loading.
- Time-span validation.
- Normalization math, including missing values and non-overlapping series.
- API response shape for valid requests.
- API behavior for invalid index ids and provider failures.

Frontend behavior can be verified manually for the first version unless a browser test harness is already introduced during implementation.

## Deployment Design

Linode deployment target:

- A Linux VM accessed with SSH.
- Docker and Docker Compose installed on the server.
- The app runs as one container exposing port `8000`.
- A reverse proxy such as Caddy or Nginx can be added later for HTTPS and domain routing.

Initial deployment does not require a database, background worker, or external secret beyond optional future market data provider keys.

## Non-Goals For First Version

- User accounts or authentication.
- Exchange-grade real-time tick data.
- Paid market data integration.
- Persistent historical database.
- Alerts, emails, or scheduled reports.
- Mobile-native app.

## Subagent Implementation Split

After the implementation plan is approved, work can be split into these independent task areas:

- Data provider and normalization module.
- FastAPI routes, validation, and caching.
- Frontend controls and chart rendering.
- Docker and Linode deployment files.
- Tests and final integration review.
