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


def test_normalize_series_sorts_by_date_and_preserves_non_overlapping_series() -> None:
    series = {
        "sp500": [
            PricePoint(date=date(2024, 1, 5), close=110.0),
            PricePoint(date=date(2024, 1, 1), close=100.0),
        ],
        "nikkei225": [
            PricePoint(date=date(2024, 2, 1), close=200.0),
            PricePoint(date=date(2024, 2, 2), close=220.0),
        ],
    }

    result = normalize_series(series)

    assert [point.date for point in result["sp500"]] == [
        date(2024, 1, 1),
        date(2024, 1, 5),
    ]
    assert result["sp500"][1].normalized == 110.0
    assert [point.date for point in result["nikkei225"]] == [
        date(2024, 2, 1),
        date(2024, 2, 2),
    ]


def test_resolve_period_maps_supported_time_spans() -> None:
    assert resolve_period(TimeSpan.ONE_MONTH) == "1mo"
    assert resolve_period(TimeSpan.YEAR_TO_DATE) == "ytd"
    assert resolve_period(TimeSpan.TEN_YEARS) == "10y"
    assert resolve_period(TimeSpan.TWENTY_YEARS) == "max"
    assert resolve_period(TimeSpan.THIRTY_YEARS) == "max"
    assert resolve_period(TimeSpan.MAX) == "max"


def test_resolve_period_rejects_unknown_time_span() -> None:
    with pytest.raises(ValueError, match="Unsupported time span"):
        resolve_period("BAD")
