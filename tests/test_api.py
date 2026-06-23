from datetime import date

from fastapi.testclient import TestClient

from app.main import create_app
from app.models import AssetDefinition, IndexDefinition, PricePoint, TimeSpan
from app.providers import SampleDataProvider


def _client() -> TestClient:
    indices = [
        IndexDefinition(
            id="sp500",
            name="S&P 500",
            country="United States",
            symbol="^GSPC",
        ),
        IndexDefinition(
            id="nikkei225",
            name="Nikkei 225",
            country="Japan",
            symbol="^N225",
        ),
    ]
    app = create_app(
        indices=indices,
        provider=SampleDataProvider(as_of=date(2024, 1, 31)),
        cache_ttl_seconds=60,
    )
    return TestClient(app)


def test_api_indices_returns_configured_indices() -> None:
    response = _client().get("/api/indices")

    assert response.status_code == 200
    assert response.json() == {
        "indices": [
            {
                "id": "sp500",
                "name": "S&P 500",
                "country": "United States",
                "symbol": "^GSPC",
            },
            {
                "id": "nikkei225",
                "name": "Nikkei 225",
                "country": "Japan",
                "symbol": "^N225",
            },
        ]
    }


def test_api_assets_returns_configured_mixed_assets() -> None:
    app = create_app(
        indices=[
            AssetDefinition(
                id="sp500",
                name="S&P 500",
                category="index",
                region="United States",
                symbol="^GSPC",
            ),
            AssetDefinition(
                id="aapl",
                name="Apple",
                category="stock",
                region="United States",
                symbol="AAPL",
            ),
        ],
        provider=SampleDataProvider(as_of=date(2024, 1, 31)),
        cache_ttl_seconds=60,
    )

    response = TestClient(app).get("/api/assets")

    assert response.status_code == 200
    assert response.json() == {
        "assets": [
            {
                "id": "sp500",
                "name": "S&P 500",
                "category": "index",
                "region": "United States",
                "symbol": "^GSPC",
            },
            {
                "id": "aapl",
                "name": "Apple",
                "category": "stock",
                "region": "United States",
                "symbol": "AAPL",
            },
        ]
    }


def test_api_indices_filters_asset_list_to_indices() -> None:
    app = create_app(
        indices=[
            AssetDefinition(
                id="sp500",
                name="S&P 500",
                category="index",
                region="United States",
                symbol="^GSPC",
            ),
            AssetDefinition(
                id="aapl",
                name="Apple",
                category="stock",
                region="United States",
                symbol="AAPL",
            ),
        ],
        provider=SampleDataProvider(as_of=date(2024, 1, 31)),
        cache_ttl_seconds=60,
    )

    response = TestClient(app).get("/api/indices")

    assert response.status_code == 200
    assert [item["id"] for item in response.json()["indices"]] == ["sp500"]


def test_api_trends_returns_normalized_series() -> None:
    response = _client().get("/api/trends?ids=sp500,nikkei225&span=1M")

    assert response.status_code == 200
    payload = response.json()
    assert payload["span"] == "1M"
    assert payload["warnings"] == []
    assert [series["id"] for series in payload["series"]] == [
        "sp500",
        "nikkei225",
    ]
    assert payload["series"][0]["points"][0]["normalized"] == 100.0
    assert payload["series"][0]["points"][-1]["date"] == "2024-01-31"


def test_api_trends_accepts_stocks_commodities_and_fx() -> None:
    app = create_app(
        indices=[
            AssetDefinition(
                id="aapl",
                name="Apple",
                category="stock",
                region="United States",
                symbol="AAPL",
            ),
            AssetDefinition(
                id="gold",
                name="Gold Futures",
                category="commodity",
                region="Global",
                symbol="GC=F",
            ),
            AssetDefinition(
                id="eurusd",
                name="EUR/USD",
                category="fx",
                region="Foreign Exchange",
                symbol="EURUSD=X",
            ),
        ],
        provider=SampleDataProvider(as_of=date(2024, 1, 31)),
        cache_ttl_seconds=60,
    )

    response = TestClient(app).get("/api/trends?ids=aapl,gold,eurusd&span=1M")

    assert response.status_code == 200
    payload = response.json()
    assert [series["id"] for series in payload["series"]] == [
        "aapl",
        "gold",
        "eurusd",
    ]
    assert [series["category"] for series in payload["series"]] == [
        "stock",
        "commodity",
        "fx",
    ]


def test_api_trends_rejects_unknown_index_ids() -> None:
    response = _client().get("/api/trends?ids=sp500,missing&span=1M")

    assert response.status_code == 400
    assert response.json()["detail"] == "Unknown index ids: missing"


def test_api_trends_rejects_unsupported_time_span() -> None:
    response = _client().get("/api/trends?ids=sp500&span=BAD")

    assert response.status_code == 422


def test_api_trends_returns_partial_series_when_provider_fails() -> None:
    indices = [
        IndexDefinition(
            id="sp500",
            name="S&P 500",
            country="United States",
            symbol="^GSPC",
        ),
        IndexDefinition(
            id="nikkei225",
            name="Nikkei 225",
            country="Japan",
            symbol="^N225",
        ),
    ]
    app = create_app(
        indices=indices,
        provider=PartiallyFailingProvider(),
        cache_ttl_seconds=60,
    )

    response = TestClient(app).get("/api/trends?ids=sp500,nikkei225&span=1M")

    assert response.status_code == 200
    payload = response.json()
    assert [series["id"] for series in payload["series"]] == ["sp500"]
    assert payload["warnings"] == ["nikkei225: data unavailable"]


def test_api_hold_return_simulation_returns_sampled_distribution() -> None:
    indices = [
        IndexDefinition(
            id="sp500",
            name="S&P 500",
            country="United States",
            symbol="^GSPC",
        )
    ]
    app = create_app(
        indices=indices,
        provider=FixedPriceProvider(
            [
                PricePoint(date=date(2020, 1, 2), close=100.0),
                PricePoint(date=date(2020, 6, 1), close=120.0),
                PricePoint(date=date(2021, 1, 4), close=110.0),
                PricePoint(date=date(2021, 6, 1), close=132.0),
            ]
        ),
        cache_ttl_seconds=60,
    )

    response = TestClient(app).get(
        "/api/simulations/hold-return"
        "?id=sp500&sample_count=2&holding_years=1&seed=1"
    )

    assert response.status_code == 200
    payload = response.json()
    assert payload["index"] == {
        "id": "sp500",
        "name": "S&P 500",
        "country": "United States",
        "symbol": "^GSPC",
    }
    assert payload["parameters"] == {
        "sample_count": 2,
        "holding_years": 1,
        "seed": 1,
    }
    assert payload["data_range"] == {
        "start": "2020-01-02",
        "end": "2021-06-01",
    }
    assert payload["summary"]["sample_count"] == 2
    assert len(payload["samples"]) == 2
    assert {
        "buy_date",
        "sell_date",
        "buy_close",
        "sell_close",
        "return_percent",
    } <= set(payload["samples"][0])


def test_api_hold_return_simulation_rejects_insufficient_history() -> None:
    indices = [
        IndexDefinition(
            id="sp500",
            name="S&P 500",
            country="United States",
            symbol="^GSPC",
        )
    ]
    app = create_app(
        indices=indices,
        provider=FixedPriceProvider(
            [
                PricePoint(date=date(2020, 1, 2), close=100.0),
                PricePoint(date=date(2020, 6, 1), close=120.0),
            ]
        ),
        cache_ttl_seconds=60,
    )

    response = TestClient(app).get(
        "/api/simulations/hold-return"
        "?id=sp500&sample_count=2&holding_years=1&seed=1"
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "no eligible buy dates exist"


def test_api_threshold_exit_simulation_returns_exit_distribution() -> None:
    indices = [
        IndexDefinition(
            id="sp500",
            name="S&P 500",
            country="United States",
            symbol="^GSPC",
        )
    ]
    app = create_app(
        indices=indices,
        provider=FixedPriceProvider(
            [
                PricePoint(date=date(2020, 1, 2), close=100.0),
                PricePoint(date=date(2020, 1, 3), close=111.0),
                PricePoint(date=date(2020, 1, 6), close=90.0),
                PricePoint(date=date(2021, 1, 6), close=95.0),
            ]
        ),
        cache_ttl_seconds=60,
    )

    response = TestClient(app).get(
        "/api/simulations/threshold-exit"
        "?id=sp500&sample_count=3&take_profit_percent=10"
        "&stop_loss_percent=10&max_holding_years=1&seed=6"
    )

    assert response.status_code == 200
    payload = response.json()
    assert payload["parameters"] == {
        "sample_count": 3,
        "take_profit_percent": 10.0,
        "stop_loss_percent": 10.0,
        "max_holding_years": 1,
        "seed": 6,
    }
    assert payload["summary"]["sample_count"] == 3
    assert payload["summary"]["take_profit_rate_percent"] > 0
    assert payload["summary"]["stop_loss_rate_percent"] > 0
    assert payload["summary"]["max_holding_rate_percent"] > 0
    assert payload["summary"]["average_holding_days"] > 0
    assert {
        "buy_date",
        "sell_date",
        "buy_close",
        "sell_close",
        "return_percent",
        "holding_days",
        "exit_reason",
    } <= set(payload["samples"][0])


def test_root_serves_frontend() -> None:
    response = _client().get("/")

    assert response.status_code == 200
    assert "Global Index Trends" in response.text


class PartiallyFailingProvider:
    def fetch_prices(
        self,
        index: IndexDefinition,
        span: TimeSpan,
    ) -> list[PricePoint]:
        if index.id == "nikkei225":
            raise RuntimeError("provider down")
        return [
            PricePoint(date=date(2024, 1, 1), close=100.0),
            PricePoint(date=date(2024, 1, 2), close=110.0),
        ]


class FixedPriceProvider:
    def __init__(self, points: list[PricePoint]) -> None:
        self._points = points

    def fetch_prices(
        self,
        index: IndexDefinition,
        span: TimeSpan,
    ) -> list[PricePoint]:
        return self._points
