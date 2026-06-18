import sys
from datetime import date
from types import SimpleNamespace

import pandas as pd

from app.models import IndexDefinition, PricePoint, TimeSpan
from app.providers import SampleDataProvider, YFinanceProvider, create_provider


def test_sample_provider_returns_deterministic_price_points() -> None:
    provider = SampleDataProvider()
    index = IndexDefinition(
        id="sp500",
        name="S&P 500",
        country="United States",
        symbol="^GSPC",
    )

    points = provider.fetch_prices(index, TimeSpan.ONE_MONTH)

    assert len(points) >= 20
    assert points[0].close > 0
    assert points[-1].date > points[0].date


def test_sample_provider_generates_non_linear_trend_shape() -> None:
    provider = SampleDataProvider(as_of=date(2024, 1, 31))
    index = IndexDefinition(
        id="sp500",
        name="S&P 500",
        country="United States",
        symbol="^GSPC",
    )

    points = provider.fetch_prices(index, TimeSpan.ONE_MONTH)
    deltas = [
        round(points[index + 1].close - points[index].close, 4)
        for index in range(len(points) - 1)
    ]

    assert len(set(deltas)) > 3


def test_sample_provider_max_span_contains_decades_of_points() -> None:
    provider = SampleDataProvider(as_of=date(2024, 1, 31))
    index = IndexDefinition(
        id="sp500",
        name="S&P 500",
        country="United States",
        symbol="^GSPC",
    )

    points = provider.fetch_prices(index, TimeSpan.MAX)

    assert len(points) >= 365 * 40


def test_create_provider_can_select_sample_provider() -> None:
    provider = create_provider("sample")

    assert isinstance(provider, SampleDataProvider)


def test_yfinance_provider_reads_close_prices_from_multiindex_frame(
    monkeypatch,
) -> None:
    index = IndexDefinition(
        id="sp500",
        name="S&P 500",
        country="United States",
        symbol="^GSPC",
    )
    frame = pd.DataFrame(
        data=[
            [100.0],
            [110.0],
        ],
        index=pd.to_datetime(["2024-01-01", "2024-01-02"]),
        columns=pd.MultiIndex.from_tuples([("Close", "^GSPC")]),
    )
    fake_yfinance = SimpleNamespace(download=lambda *args, **kwargs: frame)
    monkeypatch.setitem(sys.modules, "yfinance", fake_yfinance)

    points = YFinanceProvider().fetch_prices(index, TimeSpan.ONE_MONTH)

    assert points == [
        PricePoint(date=date(2024, 1, 1), close=100.0),
        PricePoint(date=date(2024, 1, 2), close=110.0),
    ]
