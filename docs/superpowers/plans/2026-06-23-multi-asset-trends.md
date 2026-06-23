# Multi Asset Trends Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Extend the normalized trend chart and simulation selector from equity indices to indices, stocks, commodities, and FX pairs.

**Architecture:** Generalize the existing index configuration and API serialization to an asset model while preserving `/api/indices` for compatibility. Continue using the existing yfinance provider because all first-pass assets are provider symbols.

**Tech Stack:** Python 3.11, FastAPI, PyYAML, pytest, vanilla HTML/CSS/JavaScript.

---

## Tasks

### Task 1: Asset Model And Configuration

**Files:**
- Modify: `app/models.py`
- Modify: `app/config.py`
- Create: `config/assets.yml`
- Modify: `tests/test_config.py`

- [ ] Write failing tests for loading `AssetDefinition` values with `category` and `region`, and for default loading from `config/assets.yml`.
- [ ] Implement `AssetDefinition`, keep `IndexDefinition` as a compatibility alias, and add default category/region handling for legacy config shape.
- [ ] Add `config/assets.yml` with existing indices plus stocks, commodities, and FX.
- [ ] Run `pytest tests/test_config.py -v`.

### Task 2: API Generalization

**Files:**
- Modify: `app/main.py`
- Modify: `tests/test_api.py`

- [ ] Write failing tests for `/api/assets`, `/api/indices` filtering, and `/api/trends` accepting mixed asset categories.
- [ ] Update app creation, selection, serialization, trend endpoint, and simulation endpoint to use assets.
- [ ] Run `pytest tests/test_api.py -v`.

### Task 3: Frontend Asset Filters

**Files:**
- Modify: `app/static/index.html`
- Modify: `app/static/app.js`
- Modify: `app/static/styles.css`
- Modify: `tests/test_static_assets.py`

- [ ] Write failing static tests for `/api/assets`, `asset-category-filter`, and asset filter rendering functions.
- [ ] Update the selector label, fetch `/api/assets`, render category filters, filter visible asset checkboxes, and keep simulation options populated from all assets.
- [ ] Run `pytest tests/test_static_assets.py -v` and `node --check app/static/app.js`.

### Task 4: Verification And Commit

**Files:**
- No additional files.

- [ ] Run `.venv/bin/python -m pytest -v`.
- [ ] Restart local uvicorn on port 8000.
- [ ] Verify `/api/assets` includes category values for stock, commodity, and FX.
- [ ] Verify `/api/trends?ids=aapl,gold,eurusd&span=1Y` returns three series.
- [ ] Commit the implementation.
