# Multi Asset Trends Design

## Goal

Extend the existing normalized trend chart from equity indices only to multiple asset classes: indices, individual stocks, commodities, and foreign exchange pairs.

## Scope

The first implementation uses Yahoo Finance symbols through the existing yfinance provider. It focuses on long-range normalized trend comparison and does not add intraday stock charts, A-share limit-up/limit-down quote analysis, or paid real-time feeds.

## Asset Universe

Assets are configured in one YAML file with these fields:

- `id`: stable internal id
- `name`: display name
- `category`: one of `index`, `stock`, `commodity`, or `fx`
- `region`: country, market, or global region label
- `symbol`: provider symbol

The initial list keeps all existing indices and adds an expanded curated set:

- Stocks: major U.S. large-cap stocks and major China A-share large-cap/sector leader stocks
- Commodities: Gold, WTI Crude Oil, Silver, Copper, Natural Gas
- FX: EUR/USD, USD/JPY, GBP/USD, USD/CNY, AUD/USD

## API Design

Add `GET /api/assets`, returning all configured assets with category and region metadata.

Keep `GET /api/indices` for compatibility, returning only assets whose category is `index`.

Keep `GET /api/trends`, but resolve ids against the full asset list rather than indices only. The response series includes the new `category` and `region` fields.

Keep `GET /api/simulations/hold-return`, but allow any configured asset id. This keeps the existing strategy simulation available for stocks, commodities, and FX as well as indices.

## Frontend Design

Rename the user-facing selector from indices to assets and add compact category filter buttons:

- All
- Indices
- Stocks
- Commodities
- FX

The existing normalized chart and time range controls remain unchanged. The default selection should still load a useful global comparison by selecting the first four index assets.

The simulation module reuses the same full asset list in its selector.

## Backward Compatibility

Existing API clients using `/api/indices` continue to work.

Existing test fixtures that construct `IndexDefinition` continue to work through a compatibility alias, while new code uses `AssetDefinition`.

## Testing

Tests cover:

- loading the new asset configuration, including category and region fields
- `/api/assets` returning mixed asset categories
- `/api/indices` returning only index assets
- `/api/trends` accepting a stock, commodity, and FX id
- static frontend hooks for asset filters and `/api/assets`
