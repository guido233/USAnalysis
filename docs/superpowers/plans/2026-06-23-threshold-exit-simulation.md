# Threshold Exit Simulation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a strategy simulator that randomly buys an asset and exits when take-profit, stop-loss, or maximum holding period is reached.

**Architecture:** Extend `app/simulation.py` with a separate threshold-exit simulation model so the existing fixed-hold simulation remains stable. Add one FastAPI endpoint that reuses cached MAX history, then add a second frontend simulation mode sharing the existing summary, histogram, and sample table patterns.

**Tech Stack:** Python dataclasses, FastAPI, pytest, vanilla HTML/CSS/JavaScript.

---

### Task 1: Threshold Exit Simulation Core

**Files:**
- Modify: `app/simulation.py`
- Test: `tests/test_simulation.py`

- [ ] **Step 1: Write failing tests**

Add tests that call `simulate_threshold_exit_returns(...)` and verify:
- a sample exits at `take_profit`
- a sample exits at `stop_loss`
- a sample exits at `max_holding`
- summary reports exit reason rates and average holding days

- [ ] **Step 2: Run tests to verify failure**

Run: `.venv/bin/python -m pytest tests/test_simulation.py -q`

Expected: import failure for `simulate_threshold_exit_returns`.

- [ ] **Step 3: Implement simulation**

Create dataclasses `ThresholdExitSample`, `ThresholdExitSummary`, `ThresholdExitSimulation`. Implement `simulate_threshold_exit_returns(points, sample_count, take_profit_percent, stop_loss_percent, max_holding_years, seed, replace)` using close-to-close returns. Sell on the first point where return is `>= take_profit_percent`, `<= -stop_loss_percent`, or on the next available trading day after `max_holding_years`.

- [ ] **Step 4: Run tests**

Run: `.venv/bin/python -m pytest tests/test_simulation.py -q`

Expected: all simulation tests pass.

### Task 2: API Endpoint

**Files:**
- Modify: `app/main.py`
- Test: `tests/test_api.py`

- [ ] **Step 1: Write failing API tests**

Add a test for `GET /api/simulations/threshold-exit` that asserts response includes `exit_reason`, `holding_days`, `take_profit_rate_percent`, `stop_loss_rate_percent`, and `max_holding_rate_percent`.

- [ ] **Step 2: Run test to verify failure**

Run: `.venv/bin/python -m pytest tests/test_api.py::test_api_threshold_exit_simulation_returns_exit_distribution -q`

Expected: HTTP 404 or missing endpoint.

- [ ] **Step 3: Implement endpoint**

Add query parameters `id`, `sample_count`, `take_profit_percent`, `stop_loss_percent`, `max_holding_years`, and optional `seed`. Reuse the existing MAX history cache and serialize summary, samples, index, data range, and strategy parameters.

- [ ] **Step 4: Run API tests**

Run: `.venv/bin/python -m pytest tests/test_api.py -q`

Expected: all API tests pass.

### Task 3: Frontend Strategy Mode

**Files:**
- Modify: `app/static/index.html`
- Modify: `app/static/app.js`
- Modify: `app/static/styles.css`
- Test: `tests/test_static_assets.py`

- [ ] **Step 1: Write failing static asset test**

Assert the frontend contains a strategy mode control, threshold inputs, `/api/simulations/threshold-exit`, exit reason labels, and bilingual copy for take-profit, stop-loss, and max holding.

- [ ] **Step 2: Run static test to verify failure**

Run: `.venv/bin/python -m pytest tests/test_static_assets.py::test_frontend_contains_threshold_exit_strategy_module -q`

Expected: failure because frontend controls are absent.

- [ ] **Step 3: Implement UI**

Add a segmented simulation mode control. In fixed-hold mode, keep current fields. In threshold-exit mode, show take-profit, stop-loss, max holding, and samples. Render new summary cards for take-profit rate, stop-loss rate, max-holding rate, average holding days, and a sample table with exit reason and holding days.

- [ ] **Step 4: Run frontend checks**

Run: `.venv/bin/python -m pytest tests/test_static_assets.py -q` and `node --check app/static/app.js`.

Expected: static tests and syntax check pass.

### Task 4: Full Verification

**Files:**
- No new code files.

- [ ] **Step 1: Run complete test suite**

Run: `.venv/bin/python -m pytest -q`

Expected: all tests pass.

- [ ] **Step 2: Browser verification**

Open `http://127.0.0.1:8000/`, switch to threshold-exit mode, run a simulation, and confirm the summary, histogram, sample table, and language switch update.

- [ ] **Step 3: Commit**

Run:
```bash
git add app/simulation.py app/main.py app/static/index.html app/static/app.js app/static/styles.css tests/test_simulation.py tests/test_api.py tests/test_static_assets.py docs/superpowers/plans/2026-06-23-threshold-exit-simulation.md
git commit -m "feat: add threshold exit simulation"
```
