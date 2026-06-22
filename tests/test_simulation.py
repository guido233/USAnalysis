from datetime import date

from app.models import PricePoint
from app.simulation import simulate_hold_returns


def test_simulation_sells_on_next_available_trading_day_after_one_year() -> None:
    points = [
        PricePoint(date=date(2020, 1, 2), close=100.0),
        PricePoint(date=date(2021, 1, 4), close=112.0),
    ]

    result = simulate_hold_returns(
        points,
        sample_count=1,
        holding_years=1,
        seed=7,
    )

    assert result.samples[0].buy_date == date(2020, 1, 2)
    assert result.samples[0].sell_date == date(2021, 1, 4)
    assert result.samples[0].return_percent == 12.0


def test_simulation_is_deterministic_when_seed_is_provided() -> None:
    points = [
        PricePoint(date=date(2020, 1, 2), close=100.0),
        PricePoint(date=date(2020, 6, 1), close=120.0),
        PricePoint(date=date(2021, 1, 4), close=110.0),
        PricePoint(date=date(2021, 6, 1), close=132.0),
    ]

    first = simulate_hold_returns(points, sample_count=4, seed=42)
    second = simulate_hold_returns(points, sample_count=4, seed=42)

    assert first.samples == second.samples


def test_simulation_summary_reports_return_distribution_metrics() -> None:
    points = [
        PricePoint(date=date(2020, 1, 2), close=100.0),
        PricePoint(date=date(2020, 2, 3), close=100.0),
        PricePoint(date=date(2020, 3, 3), close=100.0),
        PricePoint(date=date(2021, 1, 4), close=90.0),
        PricePoint(date=date(2021, 2, 3), close=110.0),
        PricePoint(date=date(2021, 3, 3), close=130.0),
    ]

    result = simulate_hold_returns(
        points,
        sample_count=3,
        holding_years=1,
        seed=1,
        replace=False,
    )

    assert result.summary.sample_count == 3
    assert result.summary.average_return_percent == 10.0
    assert result.summary.median_return_percent == 10.0
    assert result.summary.win_rate_percent == 66.666667
    assert result.summary.min_return_percent == -10.0
    assert result.summary.max_return_percent == 30.0
