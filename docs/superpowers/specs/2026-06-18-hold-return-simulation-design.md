# Hold Return Simulation Design

## Goal

Add an analysis module to the existing index comparison page that simulates a simple buy-and-hold strategy: randomly buy one selected index, hold for one calendar year, sell, and visualize the sampled return distribution.

## User Workflow

The user opens the same page used for normalized index trends. Below the existing trend chart, the user selects one index for strategy analysis, keeps or changes the default sample count of 500, and runs the simulation. The page renders the return distribution and summary metrics without navigating away.

## Strategy Rules

- The strategy buys at a historical daily close for one index.
- The default sample count is 500.
- The default holding period is one calendar year.
- Eligible buy dates must have enough later price history to sell after the holding period.
- The target sell date is the buy date plus one calendar year.
- If the target sell date is not a trading day, the simulation sells on the next available trading day.
- Return percent is `(sell_close / buy_close - 1) * 100`.
- The first implementation excludes dividends, taxes, transaction costs, slippage, currency conversion, and reinvestment effects.

## Backend Design

Create a focused simulation module that accepts a sorted list of `PricePoint` values and returns:

- individual samples with buy date, sell date, buy close, sell close, and return percent
- summary metrics: sample count, average return, median return, win rate, minimum return, and maximum return
- available data range for the index

Expose the behavior through `GET /api/simulations/hold-return` with query parameters:

- `id`: one configured index id
- `sample_count`: integer, default 500, bounded to prevent excessive work
- `holding_years`: integer, default 1, bounded for future extension
- `seed`: optional integer for deterministic reruns and tests

The endpoint reuses the existing market data provider and cache, fetching `TimeSpan.MAX` data for the selected index so long histories are available for sampling.

## Frontend Design

Add an analysis panel below the trend chart. The panel contains:

- an index select populated from the existing `/api/indices` response
- numeric inputs for holding years and sample count
- a run button
- summary metric tiles
- an SVG histogram showing return distribution
- a compact sample table with a small subset of sampled trades

The visual style should match the existing utilitarian dashboard: compact controls, clear numbers, restrained colors, and no marketing copy.

## Error Handling

If the selected index has too little data for the requested holding period, the API returns a 400 error with a clear message. If the data provider fails, the endpoint returns a 503-style API error instead of silently presenting misleading simulation results.

The frontend displays API errors inside the analysis panel and keeps the existing trend chart intact.

## Testing

Backend tests cover:

- one-year sell date selection using the next available trading day
- deterministic sampling when `seed` is provided
- summary metric calculation
- API response shape for a valid simulation
- API rejection when there is insufficient history

Static asset tests cover the presence of the new analysis controls and visualization hooks.
