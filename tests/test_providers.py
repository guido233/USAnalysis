from app.models import IndexDefinition, TimeSpan
from app.providers import SampleDataProvider, create_provider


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


def test_create_provider_can_select_sample_provider() -> None:
    provider = create_provider("sample")

    assert isinstance(provider, SampleDataProvider)
