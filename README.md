# USAnalysis

USAnalysis is a Python service for comparing major global equity index trends on a shared normalized chart.

The first version will provide:

- A web UI for selecting multiple country/region indices.
- Selectable time spans for trend comparison.
- Server-side normalization so each selected series starts at `100`.
- A Python backend that can later swap from a free data source to a paid market data API.
- Docker-based deployment for a Linode server.

The initial implementation target is FastAPI with a lightweight browser UI served by the same Python app.

## Local Setup

Use Python 3.11 or newer.

```bash
python3.11 -m venv .venv
.venv/bin/python -m pip install -e ".[dev]"
```

Run tests:

```bash
.venv/bin/python -m pytest -v
```

Run the service with deterministic sample data:

```bash
USANALYSIS_DATA_PROVIDER=sample .venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Open `http://127.0.0.1:8000`.

## Data Providers

The default provider is `yfinance`, with a sample fallback if live data is unavailable. Set `USANALYSIS_DATA_PROVIDER=sample` for deterministic local testing without network access.

## Docker

Build and run locally:

```bash
docker compose up --build
```

The service listens on `http://127.0.0.1:8000`.

## Linode Deployment Outline

1. SSH into the Linode server.
2. Install Docker and Docker Compose.
3. Clone or copy this repository to the server.
4. Run `docker compose up -d --build`.
5. Add Caddy or Nginx later if a domain and HTTPS are needed.
