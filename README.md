# USAnalysis

USAnalysis is a Python service for comparing major global equity index trends on a shared normalized chart.

The first version will provide:

- A web UI for selecting multiple country/region indices.
- Selectable time spans for trend comparison.
- Server-side normalization so each selected series starts at `100`.
- A Python backend that can later swap from a free data source to a paid market data API.
- Docker-based deployment for a Linode server.

The initial implementation target is FastAPI with a lightweight browser UI served by the same Python app.
