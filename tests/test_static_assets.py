from pathlib import Path


def test_chart_javascript_renders_date_axis_labels() -> None:
    app_js = Path("app/static/app.js").read_text(encoding="utf-8")

    assert "axis-date-label" in app_js
    assert "formatAxisDate" in app_js
