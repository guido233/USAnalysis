from pathlib import Path


def test_chart_javascript_renders_date_axis_labels() -> None:
    app_js = Path("app/static/app.js").read_text(encoding="utf-8")

    assert "axis-date-label" in app_js
    assert "formatAxisDate" in app_js


def test_frontend_defaults_to_max_history_and_has_hover_crosshair() -> None:
    app_js = Path("app/static/app.js").read_text(encoding="utf-8")

    assert 'span: "MAX"' in app_js
    assert '"30Y"' in app_js
    assert '"MAX"' in app_js
    assert "chart-tooltip" in app_js
    assert "crosshair-line" in app_js


def test_frontend_contains_hold_return_simulation_module() -> None:
    index_html = Path("app/static/index.html").read_text(encoding="utf-8")
    app_js = Path("app/static/app.js").read_text(encoding="utf-8")

    assert "simulation-panel" in index_html
    assert "/api/simulations/hold-return" in app_js
    assert "drawSimulationHistogram" in app_js
    assert "renderSimulationSummary" in app_js


def test_frontend_contains_asset_category_filters() -> None:
    index_html = Path("app/static/index.html").read_text(encoding="utf-8")
    app_js = Path("app/static/app.js").read_text(encoding="utf-8")

    assert "asset-category-filter" in index_html
    assert "/api/assets" in app_js
    assert "renderAssetCategoryFilters" in app_js
    assert "selectedCategory" in app_js
