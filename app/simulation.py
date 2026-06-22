from bisect import bisect_left
from dataclasses import dataclass
from datetime import date
import random
from statistics import median

from app.models import PricePoint


@dataclass(frozen=True)
class HoldReturnSample:
    buy_date: date
    buy_close: float
    sell_date: date
    sell_close: float
    return_percent: float


@dataclass(frozen=True)
class HoldReturnSummary:
    sample_count: int
    average_return_percent: float
    median_return_percent: float
    win_rate_percent: float
    min_return_percent: float
    max_return_percent: float


@dataclass(frozen=True)
class HoldReturnSimulation:
    samples: list[HoldReturnSample]
    summary: HoldReturnSummary


def simulate_hold_returns(
    points: list[PricePoint],
    sample_count: int = 500,
    holding_years: int = 1,
    seed: int | None = None,
    replace: bool = True,
) -> HoldReturnSimulation:
    if sample_count < 1:
        raise ValueError("sample_count must be at least 1")
    if holding_years < 1:
        raise ValueError("holding_years must be at least 1")

    valid_points = sorted(
        (point for point in points if point.close > 0),
        key=lambda point: point.date,
    )
    eligible_samples = _eligible_samples(valid_points, holding_years)
    if not eligible_samples:
        raise ValueError("no eligible buy dates exist")
    if not replace and sample_count > len(eligible_samples):
        raise ValueError("sample_count exceeds eligible buy dates without replacement")

    rng = random.Random(seed)
    if replace:
        samples = [rng.choice(eligible_samples) for _ in range(sample_count)]
    else:
        samples = rng.sample(eligible_samples, sample_count)

    return HoldReturnSimulation(
        samples=samples,
        summary=_summarize(samples),
    )


def _eligible_samples(
    points: list[PricePoint],
    holding_years: int,
) -> list[HoldReturnSample]:
    dates = [point.date for point in points]
    samples: list[HoldReturnSample] = []

    for buy_point in points:
        target_date = _add_years(buy_point.date, holding_years)
        sell_index = bisect_left(dates, target_date)
        if sell_index >= len(points):
            continue

        sell_point = points[sell_index]
        return_percent = round((sell_point.close / buy_point.close - 1) * 100, 6)
        samples.append(
            HoldReturnSample(
                buy_date=buy_point.date,
                buy_close=buy_point.close,
                sell_date=sell_point.date,
                sell_close=sell_point.close,
                return_percent=return_percent,
            )
        )

    return samples


def _add_years(value: date, years: int) -> date:
    try:
        return value.replace(year=value.year + years)
    except ValueError:
        return value.replace(year=value.year + years, day=28)


def _summarize(samples: list[HoldReturnSample]) -> HoldReturnSummary:
    returns = [sample.return_percent for sample in samples]
    wins = sum(1 for value in returns if value > 0)

    return HoldReturnSummary(
        sample_count=len(samples),
        average_return_percent=round(sum(returns) / len(returns), 6),
        median_return_percent=round(median(returns), 6),
        win_rate_percent=round(wins / len(returns) * 100, 6),
        min_return_percent=round(min(returns), 6),
        max_return_percent=round(max(returns), 6),
    )
