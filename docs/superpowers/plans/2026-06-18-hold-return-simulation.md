# Hold Return Simulation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a strategy analysis module that randomly samples one-year buy-and-hold returns for a selected index and visualizes the distribution on the existing page.

**Architecture:** Add a focused `app/simulation.py` module for pure calculation, expose it through a new FastAPI endpoint that reuses the existing market data provider/cache, and add a compact frontend analysis panel below the current normalized trend chart. Keep the chart and simulation concerns separate so each can be tested independently.

**Tech Stack:** Python 3.11, FastAPI, pytest, vanilla HTML/CSS/JavaScript, SVG.

---

## File Structure

- Create `app/simulation.py`: pure strategy simulation logic and summary statistics.
- Modify `app/main.py`: add simulation endpoint, shared price loading helper, endpoint serialization, and API validation.
- Modify `app/static/index.html`: add analysis panel markup.
- Modify `app/static/app.js`: add simulation state, API call, summary rendering, histogram rendering, and sample table rendering.
- Modify `app/static/styles.css`: add responsive analysis panel and histogram styles.
- Modify `tests/test_api.py`: test new API success and insufficient-history behavior.
- Create `tests/test_simulation.py`: test pure simulation behavior.
- Modify `tests/test_static_assets.py`: assert static hooks for simulation UI.

### Task 1: Pure Simulation Logic

**Files:**
- Create: `app/simulation.py`
- Create: `tests/test_simulation.py`

- [ ] **Step 1: Write failing tests for simulation behavior**

Create `tests/test_simulation.py` with tests for one-year sell selection, seeded deterministic sampling, and summary statistics.

```python
from datetime import date

from app.models import PricePoint
from app.simulation import simulate_hold_returns


def test_simulation_sells_on_next_available_trading_day_after_one_year() -> None:
    points = [
        PricePoint(date=date(2020, 1, 2), close=100.0),
        PricePoint(date=date(2021, 1, 4), close=112.0),
    ]

    result = simulate_hold_returns(
        points,
        sample_count=1,
        holding_years=1,
        seed=7,
    )

    assert len(result.samples) == 1
    sample = result.samples[0]
    assert sample.buy_date == date(2020, 1, 2)
    assert sample.sell_date == date(2021, 1, 4)
    assert sample.return_percent == 12.0


def test_simulation_is_deterministic_when_seed_is_provided() -> None:
    points = [
        PricePoint(date=date(2020, 1, 2), close=100.0),
        PricePoint(date=date(2020, 6, 1), close=120.0),
        PricePoint(date=date(2021, 1, 4), close=110.0),
        PricePoint(date=date(2021, 6, 1), close=132.0),
    ]

    first = simulate_hold_returns(points, sample_count=4, holding_years=1, seed=42)
    second = simulate_hold_returns(points, sample_count=4, holding_years=1, seed=42)

    assert first.samples == second.samples


def test_simulation_summary_reports_return_distribution_metrics() -> None:
    points = [
        PricePoint(date=date(2020, 1, 2), close=100.0),
        PricePoint(date=date(2020, 2, 3), close=100.0),
        PricePoint(date=date(2020, 3, 3), close=100.0),
        PricePoint(date=date(2021, 1, 4), close=90.0),
        PricePoint(date=date(2021, 2, 3), close=110.0),
        PricePoint(date=date(2021, 3, 3), close=130.0),
    ]

    result = simulate_hold_returns(
        points,
        sample_count=3,
        holding_years=1,
        seed=1,
        replace=False,
    )

    assert result.summary.sample_count == 3
    assert result.summary.average_return_percent == 10.0
    assert result.summary.median_return_percent == 10.0
    assert result.summary.win_rate_percent == 66.666667
    assert result.summary.min_return_percent == -10.0
    assert result.summary.max_return_percent == 30.0
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `.venv/bin/python -m pytest tests/test_simulation.py -v`

Expected: FAIL with `ModuleNotFoundError: No module named 'app.simulation'`.

- [ ] **Step 3: Implement minimal simulation module**

Create `app/simulation.py` with dataclasses for `HoldReturnSample`, `HoldReturnSummary`, and `HoldReturnSimulation`, plus `simulate_hold_returns`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `.venv/bin/python -m pytest tests/test_simulation.py -v`

Expected: 3 passed.

### Task 2: Simulation API

**Files:**
- Modify: `app/main.py`
- Modify: `tests/test_api.py`

- [ ] **Step 1: Write failing API tests**

Add tests that call `/api/simulations/hold-return?id=sp500&sample_count=2&holding_years=1&seed=1` and assert response shape, and another test asserting 400 for insufficient data.

- [ ] **Step 2: Run API tests to verify they fail**

Run: `.venv/bin/python -m pytest tests/test_api.py -v`

Expected: FAIL with 404 for the new endpoint.

- [ ] **Step 3: Add endpoint and shared price loader**

In `app/main.py`, add `GET /api/simulations/hold-return`, fetch `TimeSpan.MAX` prices for the selected index through the same cache/provider path, call `simulate_hold_returns`, and serialize the result.

- [ ] **Step 4: Run API tests to verify they pass**

Run: `.venv/bin/python -m pytest tests/test_api.py tests/test_simulation.py -v`

Expected: all selected tests pass.

### Task 3: Frontend Analysis Module

**Files:**
- Modify: `app/static/index.html`
- Modify: `app/static/app.js`
- Modify: `app/static/styles.css`
- Modify: `tests/test_static_assets.py`

- [ ] **Step 1: Write failing static tests**

Update `tests/test_static_assets.py` to assert that the HTML contains `simulation-panel`, and JavaScript contains `/api/simulations/hold-return`, `drawSimulationHistogram`, and `renderSimulationSummary`.

- [ ] **Step 2: Run static tests to verify they fail**

Run: `.venv/bin/python -m pytest tests/test_static_assets.py -v`

Expected: FAIL because simulation hooks do not exist yet.

- [ ] **Step 3: Add analysis panel markup**

Add a section below the chart panel with controls for index, holding years, sample count, run button, status, summary grid, histogram container, and sample table.

- [ ] **Step 4: Add frontend behavior and visualization**

Update `app/static/app.js` to populate the simulation index select, call the new API, render summary metrics, render an SVG histogram with zero-return reference line, and render up to 12 sample rows.

- [ ] **Step 5: Add responsive styles**

Update `app/static/styles.css` so the analysis module matches the existing dashboard layout and remains usable on mobile.

- [ ] **Step 6: Run static tests to verify they pass**

Run: `.venv/bin/python -m pytest tests/test_static_assets.py -v`

Expected: all static tests pass.

### Task 4: Full Verification

**Files:**
- No new files.

- [ ] **Step 1: Run full unit test suite**

Run: `.venv/bin/python -m pytest -v`

Expected: all tests pass.

- [ ] **Step 2: Verify API manually with local server**

Run: `curl -s "http://127.0.0.1:8000/api/simulations/hold-return?id=nasdaq100&sample_count=500&holding_years=1&seed=1"`

Expected: JSON with `samples`, `summary`, and `data_range`, where `summary.sample_count` is 500 when enough history is available.

- [ ] **Step 3: Commit implementation**

Run:

```bash
git add app tests docs
git commit -m "feat: add hold return simulation analysis"
```

Expected: commit succeeds on the feature branch.
