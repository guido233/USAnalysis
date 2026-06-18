from datetime import date

from fastapi.testclient import TestClient

from app.main import create_app
from app.models import IndexDefinition, PricePoint, TimeSpan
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
