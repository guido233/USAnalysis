# Global Index Trends Service Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and run a Python web service that compares major global index trends on a normalized chart.

**Architecture:** FastAPI serves both JSON API endpoints and a lightweight static frontend. Python modules handle index configuration, market data fetching, time-span validation, caching, and normalization. The app is packaged for Docker deployment on a Linode server.

**Tech Stack:** Python 3.11+, FastAPI, Uvicorn, Pandas, yfinance, PyYAML, pytest, httpx, Plotly.js.

---

## File Structure

- `pyproject.toml` defines runtime and test dependencies plus pytest configuration.
- `.env.example` documents optional runtime environment variables.
- `app/main.py` exposes the FastAPI app and static frontend.
- `app/config.py` loads configured index metadata.
- `app/models.py` defines shared dataclasses and supported time spans.
- `app/providers.py` defines provider interfaces, yfinance provider, and deterministic sample fallback provider.
- `app/normalization.py` normalizes price series to a starting value of `100`.
- `app/cache.py` provides a simple in-memory TTL cache.
- `app/static/index.html` provides the browser shell.
- `app/static/app.js` calls the API and renders the chart.
- `app/static/styles.css` styles the UI.
- `config/indices.yml` contains the first index universe.
- `tests/test_config.py` covers index configuration loading.
- `tests/test_normalization.py` covers normalization behavior.
- `tests/test_cache.py` covers cache TTL behavior.
- `tests/test_api.py` covers API response shape and error behavior.
- `Dockerfile` builds the production service image.
- `docker-compose.yml` runs the service on a Linode host.

## Task 1: Python Project Skeleton

**Files:**
- Create: `pyproject.toml`
- Create: `.env.example`
- Create: `app/__init__.py`
- Create: `tests/__init__.py`

- [ ] **Step 1: Create project metadata**

Create `pyproject.toml` with:

```toml
[project]
name = "usanalysis"
version = "0.1.0"
description = "Compare normalized trends for major global equity indices."
requires-python = ">=3.11"
dependencies = [
  "fastapi>=0.115,<1.0",
  "uvicorn[standard]>=0.30,<1.0",
  "pandas>=2.2,<3.0",
  "yfinance>=0.2,<1.0",
  "PyYAML>=6.0,<7.0",
]

[project.optional-dependencies]
dev = [
  "pytest>=8.0,<9.0",
  "httpx>=0.27,<1.0",
]

[tool.pytest.ini_options]
testpaths = ["tests"]
pythonpath = ["."]
```

- [ ] **Step 2: Create environment example**

Create `.env.example` with:

```dotenv
USANALYSIS_DATA_PROVIDER=yfinance
USANALYSIS_CACHE_TTL_SECONDS=300
USANALYSIS_HOST=0.0.0.0
USANALYSIS_PORT=8000
```

- [ ] **Step 3: Create package markers**

Create empty `app/__init__.py` and `tests/__init__.py`.

- [ ] **Step 4: Verify metadata parses**

Run: `python3 -m tomllib pyproject.toml`

Expected: the command exits with status `0`.

- [ ] **Step 5: Commit**

Run:

```bash
git add pyproject.toml .env.example app/__init__.py tests/__init__.py
git commit -m "chore: add Python project skeleton"
```

## Task 2: Index Configuration

**Files:**
- Create: `config/indices.yml`
- Create: `app/models.py`
- Create: `app/config.py`
- Create: `tests/test_config.py`

- [ ] **Step 1: Write failing tests**

Create `tests/test_config.py` with:

```python
from pathlib import Path

import pytest

from app.config import load_indices


def test_load_indices_reads_configured_indices(tmp_path: Path) -> None:
    config_path = tmp_path / "indices.yml"
    config_path.write_text(
        """
indices:
  - id: sp500
    name: S&P 500
    country: United States
    symbol: ^GSPC
""".strip(),
        encoding="utf-8",
    )

    indices = load_indices(config_path)

    assert len(indices) == 1
    assert indices[0].id == "sp500"
    assert indices[0].name == "S&P 500"
    assert indices[0].country == "United States"
    assert indices[0].symbol == "^GSPC"


def test_load_indices_rejects_duplicate_ids(tmp_path: Path) -> None:
    config_path = tmp_path / "indices.yml"
    config_path.write_text(
        """
indices:
  - id: sp500
    name: S&P 500
    country: United States
    symbol: ^GSPC
  - id: sp500
    name: Duplicate
    country: United States
    symbol: DUP
""".strip(),
        encoding="utf-8",
    )

    with pytest.raises(ValueError, match="Duplicate index id"):
        load_indices(config_path)
```

- [ ] **Step 2: Verify tests fail**

Run: `pytest tests/test_config.py -v`

Expected: FAIL because `app.config` and `app.models` do not exist.

- [ ] **Step 3: Implement config loading**

Create `app/models.py` with:

```python
from dataclasses import dataclass
from enum import Enum


@dataclass(frozen=True)
class IndexDefinition:
    id: str
    name: str
    country: str
    symbol: str


class TimeSpan(str, Enum):
    ONE_MONTH = "1M"
    THREE_MONTHS = "3M"
    SIX_MONTHS = "6M"
    YEAR_TO_DATE = "YTD"
    ONE_YEAR = "1Y"
    THREE_YEARS = "3Y"
    FIVE_YEARS = "5Y"
    MAX = "MAX"
```

Create `app/config.py` with:

```python
from pathlib import Path

import yaml

from app.models import IndexDefinition


DEFAULT_INDEX_CONFIG = Path("config/indices.yml")


def load_indices(path: Path = DEFAULT_INDEX_CONFIG) -> list[IndexDefinition]:
    payload = yaml.safe_load(path.read_text(encoding="utf-8")) or {}
    raw_indices = payload.get("indices", [])
    indices: list[IndexDefinition] = []
    seen: set[str] = set()

    for item in raw_indices:
        index = IndexDefinition(
            id=str(item["id"]),
            name=str(item["name"]),
            country=str(item["country"]),
            symbol=str(item["symbol"]),
        )
        if index.id in seen:
            raise ValueError(f"Duplicate index id: {index.id}")
        seen.add(index.id)
        indices.append(index)

    return indices
```

Create `config/indices.yml` with the initial index list from the design.

- [ ] **Step 4: Verify tests pass**

Run: `pytest tests/test_config.py -v`

Expected: PASS.

- [ ] **Step 5: Commit**

Run:

```bash
git add app/models.py app/config.py config/indices.yml tests/test_config.py
git commit -m "feat: add index configuration"
```

## Task 3: Normalization and Time Span Logic

**Files:**
- Modify: `app/models.py`
- Create: `app/normalization.py`
- Create: `tests/test_normalization.py`

- [ ] **Step 1: Write failing tests**

Create `tests/test_normalization.py` with tests for:

```python
from datetime import date

import pytest

from app.models import PricePoint, TimeSpan, resolve_period
from app.normalization import normalize_series


def test_normalize_series_starts_each_series_at_100() -> None:
    series = {
        "sp500": [
            PricePoint(date=date(2024, 1, 1), close=4000.0),
            PricePoint(date=date(2024, 1, 2), close=4200.0),
        ],
        "nikkei225": [
            PricePoint(date=date(2024, 1, 1), close=30000.0),
            PricePoint(date=date(2024, 1, 2), close=31500.0),
        ],
    }

    result = normalize_series(series)

    assert result["sp500"][0].normalized == 100.0
    assert result["sp500"][1].normalized == 105.0
    assert result["nikkei225"][0].normalized == 100.0
    assert result["nikkei225"][1].normalized == 105.0


def test_normalize_series_skips_invalid_close_values() -> None:
    series = {
        "sp500": [
            PricePoint(date=date(2024, 1, 1), close=0.0),
            PricePoint(date=date(2024, 1, 2), close=4000.0),
            PricePoint(date=date(2024, 1, 3), close=4200.0),
        ]
    }

    result = normalize_series(series)

    assert [point.date for point in result["sp500"]] == [
        date(2024, 1, 2),
        date(2024, 1, 3),
    ]


def test_resolve_period_maps_supported_time_spans() -> None:
    assert resolve_period(TimeSpan.ONE_MONTH) == "1mo"
    assert resolve_period(TimeSpan.YEAR_TO_DATE) == "ytd"
    assert resolve_period(TimeSpan.MAX) == "max"


def test_resolve_period_rejects_unknown_time_span() -> None:
    with pytest.raises(ValueError, match="Unsupported time span"):
        resolve_period("BAD")
```

- [ ] **Step 2: Verify tests fail**

Run: `pytest tests/test_normalization.py -v`

Expected: FAIL because `PricePoint`, `resolve_period`, and `normalize_series` do not exist.

- [ ] **Step 3: Implement minimal behavior**

Add `PricePoint`, `NormalizedPoint`, and `resolve_period` to `app/models.py`. Create `app/normalization.py` with `normalize_series`.

- [ ] **Step 4: Verify tests pass**

Run: `pytest tests/test_normalization.py -v`

Expected: PASS.

- [ ] **Step 5: Commit**

Run:

```bash
git add app/models.py app/normalization.py tests/test_normalization.py
git commit -m "feat: add trend normalization"
```

## Task 4: Providers and Cache

**Files:**
- Create: `app/providers.py`
- Create: `app/cache.py`
- Create: `tests/test_cache.py`

- [ ] **Step 1: Write failing cache tests**

Create `tests/test_cache.py` with tests proving that cache hits return stored values and expired entries are removed.

- [ ] **Step 2: Verify cache tests fail**

Run: `pytest tests/test_cache.py -v`

Expected: FAIL because `app.cache` does not exist.

- [ ] **Step 3: Implement cache and providers**

Create `TTLCache` in `app/cache.py`. Create provider classes in `app/providers.py`:

- `MarketDataProvider` protocol
- `YFinanceProvider`
- `SampleDataProvider`
- `create_provider`

The sample provider returns deterministic data so the app can run without network access.

- [ ] **Step 4: Verify cache tests pass**

Run: `pytest tests/test_cache.py -v`

Expected: PASS.

- [ ] **Step 5: Commit**

Run:

```bash
git add app/cache.py app/providers.py tests/test_cache.py
git commit -m "feat: add market data providers"
```

## Task 5: FastAPI API

**Files:**
- Create: `app/main.py`
- Create: `tests/test_api.py`

- [ ] **Step 1: Write failing API tests**

Create tests covering:

- `GET /api/indices` returns configured indices.
- `GET /api/trends` returns normalized data for selected ids.
- Invalid index ids return status `400`.
- Unsupported time spans return status `422` or `400`.

- [ ] **Step 2: Verify API tests fail**

Run: `pytest tests/test_api.py -v`

Expected: FAIL because `app.main` does not exist.

- [ ] **Step 3: Implement API**

Create `create_app` and module-level `app` in `app/main.py`. Use dependency injection so tests can pass a fake or sample provider.

- [ ] **Step 4: Verify API tests pass**

Run: `pytest tests/test_api.py -v`

Expected: PASS.

- [ ] **Step 5: Commit**

Run:

```bash
git add app/main.py tests/test_api.py
git commit -m "feat: add FastAPI trend endpoints"
```

## Task 6: Static Frontend

**Files:**
- Create: `app/static/index.html`
- Create: `app/static/app.js`
- Create: `app/static/styles.css`
- Modify: `app/main.py`
- Modify: `tests/test_api.py`

- [ ] **Step 1: Write failing static route test**

Add a test asserting `GET /` returns HTML containing `Global Index Trends`.

- [ ] **Step 2: Verify test fails**

Run: `pytest tests/test_api.py::test_root_serves_frontend -v`

Expected: FAIL because `/` does not serve the page.

- [ ] **Step 3: Implement static frontend**

Create the HTML, CSS, and JavaScript assets. Modify `app/main.py` so `/` serves `app/static/index.html`.

- [ ] **Step 4: Verify test passes**

Run: `pytest tests/test_api.py -v`

Expected: PASS.

- [ ] **Step 5: Commit**

Run:

```bash
git add app/main.py app/static/index.html app/static/app.js app/static/styles.css tests/test_api.py
git commit -m "feat: add index comparison frontend"
```

## Task 7: Docker and Linode Deployment Files

**Files:**
- Create: `Dockerfile`
- Create: `docker-compose.yml`
- Modify: `README.md`

- [ ] **Step 1: Create deployment files**

Create a Dockerfile that installs the package dependencies and runs `uvicorn app.main:app --host 0.0.0.0 --port 8000`. Create `docker-compose.yml` exposing port `8000`.

- [ ] **Step 2: Update README**

Document local setup, local run, Docker run, and Linode deployment outline.

- [ ] **Step 3: Verify Docker configuration**

Run: `docker compose config`

Expected: If Docker Compose is installed, config prints normalized YAML and exits `0`. If Docker is unavailable locally, record that limitation and keep Python local run verification as the required gate.

- [ ] **Step 4: Commit**

Run:

```bash
git add Dockerfile docker-compose.yml README.md
git commit -m "chore: add deployment files"
```

## Task 8: Final Verification

**Files:**
- No new files unless verification reveals defects.

- [ ] **Step 1: Run full tests**

Run: `pytest -v`

Expected: all tests pass.

- [ ] **Step 2: Run local server**

Run: `uvicorn app.main:app --host 127.0.0.1 --port 8000`

Expected: server starts and listens on `http://127.0.0.1:8000`.

- [ ] **Step 3: Verify API manually**

Run: `curl http://127.0.0.1:8000/api/indices`

Expected: JSON array containing the configured indices.

Run: `curl "http://127.0.0.1:8000/api/trends?ids=sp500,nasdaq100&span=1Y"`

Expected: JSON response with normalized series data.

- [ ] **Step 4: Verify frontend manually**

Open `http://127.0.0.1:8000` and confirm the page renders controls and a chart using the sample provider when network access is unavailable.

- [ ] **Step 5: Final commit if verification changed files**

If any fixes were required after verification, commit them with a focused message.
