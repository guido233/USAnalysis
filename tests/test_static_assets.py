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


def test_frontend_contains_threshold_exit_strategy_module() -> None:
    index_html = Path("app/static/index.html").read_text(encoding="utf-8")
    app_js = Path("app/static/app.js").read_text(encoding="utf-8")

    assert "simulation-mode-switch" in index_html
    assert 'data-simulation-mode="threshold-exit"' in index_html
    assert 'id="simulation-take-profit"' in index_html
    assert 'id="simulation-stop-loss"' in index_html
    assert 'id="simulation-max-holding-years"' in index_html
    assert "/api/simulations/threshold-exit" in app_js
    assert "loadThresholdExitSimulation" in app_js
    assert "exit_reason" in app_js
    assert "take_profit_rate_percent" in app_js
    assert "止盈" in app_js
    assert "止损" in app_js
    assert "到期卖出" in app_js


def test_frontend_contains_asset_category_filters() -> None:
    index_html = Path("app/static/index.html").read_text(encoding="utf-8")
    app_js = Path("app/static/app.js").read_text(encoding="utf-8")

    assert "asset-category-filter" in index_html
    assert "/api/assets" in app_js
    assert "renderAssetCategoryFilters" in app_js
    assert "selectedCategory" in app_js


def test_frontend_contains_english_chinese_language_switch() -> None:
    index_html = Path("app/static/index.html").read_text(encoding="utf-8")
    app_js = Path("app/static/app.js").read_text(encoding="utf-8")

    assert 'id="language-switch"' in index_html
    assert 'data-language="en"' in index_html
    assert 'data-language="zh"' in index_html
    assert "const translations" in app_js
    assert "function setLanguage" in app_js
    assert "中文" in app_js
    assert "归一化走势" in app_js
    assert "收益率 = (卖出收盘价 / 买入收盘价 - 1) x 100%" in app_js
    assert "data-i18n" in index_html


def test_frontend_contains_searchable_asset_controls_and_polished_chinese_copy() -> None:
    index_html = Path("app/static/index.html").read_text(encoding="utf-8")
    app_js = Path("app/static/app.js").read_text(encoding="utf-8")
    styles = Path("app/static/styles.css").read_text(encoding="utf-8")

    assert 'id="asset-search"' in index_html
    assert 'id="simulation-asset-search"' in index_html
    assert 'id="simulation-asset-results"' in index_html
    assert 'id="simulation-selected-asset"' in index_html
    assert "assetSearchQuery" in app_js
    assert "simulationAssetQuery" in app_js
    assert "renderSimulationAssetResults" in app_js
    assert "matchAssetSearch" in app_js
    assert "策略回测" in app_js
    assert "归一化走势" in app_js
    assert "开始模拟" in app_js
    assert "持有固定期限" in app_js
    assert "最长持有年限" in app_js
    assert "asset-picker" in styles
    assert "asset-result" in styles


def test_simulation_asset_search_results_do_not_expand_form_layout() -> None:
    app_js = Path("app/static/app.js").read_text(encoding="utf-8")
    styles = Path("app/static/styles.css").read_text(encoding="utf-8")

    assert ".simulation-header" in styles
    assert "grid-template-columns: minmax(220px, 1fr) auto" in styles
    assert ".asset-results[hidden]" in styles
    assert "position: absolute" in styles
    assert "renderSimulationAssetResults(false)" in app_js
    assert "renderSimulationAssetResults(true)" in app_js


def test_frontend_places_asset_list_beside_chart_on_desktop() -> None:
    index_html = Path("app/static/index.html").read_text(encoding="utf-8")
    styles = Path("app/static/styles.css").read_text(encoding="utf-8")

    assert "workspace-layout" in index_html
    assert "asset-panel" in index_html
    assert "chart-workspace" in index_html
    assert "range-panel" in index_html
    assert "grid-template-columns: minmax(260px, 340px) minmax(0, 1fr)" in styles
    assert "max-height: calc(100vh - 190px)" in styles
    assert "overflow-y: auto" in styles


def test_simulation_metrics_include_calculation_notes() -> None:
    app_js = Path("app/static/app.js").read_text(encoding="utf-8")
    styles = Path("app/static/styles.css").read_text(encoding="utf-8")

    assert "Arithmetic mean of sampled return rates" in app_js
    assert "Share of samples with return above 0%" in app_js
    assert "Return = (sell close / buy close - 1) x 100%" in app_js
    assert "metric-tooltip" in app_js
    assert "tabIndex = 0" in app_js
    assert ".metric:hover .metric-tooltip" in styles
    assert ".metric:focus-within .metric-tooltip" in styles
    assert "simulation-formula" not in styles
