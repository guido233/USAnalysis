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


@dataclass(frozen=True)
class ThresholdExitSample:
    buy_date: date
    buy_close: float
    sell_date: date
    sell_close: float
    return_percent: float
    holding_days: int
    exit_reason: str


@dataclass(frozen=True)
class ThresholdExitSummary:
    sample_count: int
    average_return_percent: float
    median_return_percent: float
    win_rate_percent: float
    min_return_percent: float
    max_return_percent: float
    take_profit_rate_percent: float
    stop_loss_rate_percent: float
    max_holding_rate_percent: float
    average_holding_days: float


@dataclass(frozen=True)
class ThresholdExitSimulation:
    samples: list[ThresholdExitSample]
    summary: ThresholdExitSummary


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


def simulate_threshold_exit_returns(
    points: list[PricePoint],
    sample_count: int = 500,
    take_profit_percent: float = 10.0,
    stop_loss_percent: float = 10.0,
    max_holding_years: int = 1,
    seed: int | None = None,
    replace: bool = True,
) -> ThresholdExitSimulation:
    if sample_count < 1:
        raise ValueError("sample_count must be at least 1")
    if take_profit_percent <= 0:
        raise ValueError("take_profit_percent must be greater than 0")
    if stop_loss_percent <= 0:
        raise ValueError("stop_loss_percent must be greater than 0")
    if max_holding_years < 1:
        raise ValueError("max_holding_years must be at least 1")

    valid_points = sorted(
        (point for point in points if point.close > 0),
        key=lambda point: point.date,
    )
    eligible_samples = _eligible_threshold_exit_samples(
        valid_points,
        take_profit_percent=take_profit_percent,
        stop_loss_percent=stop_loss_percent,
        max_holding_years=max_holding_years,
    )
    if not eligible_samples:
        raise ValueError("no eligible buy dates exist")
    if not replace and sample_count > len(eligible_samples):
        raise ValueError("sample_count exceeds eligible buy dates without replacement")

    rng = random.Random(seed)
    if replace:
        samples = [rng.choice(eligible_samples) for _ in range(sample_count)]
    else:
        samples = rng.sample(eligible_samples, sample_count)

    return ThresholdExitSimulation(
        samples=samples,
        summary=_summarize_threshold_exit(samples),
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


def _eligible_threshold_exit_samples(
    points: list[PricePoint],
    take_profit_percent: float,
    stop_loss_percent: float,
    max_holding_years: int,
) -> list[ThresholdExitSample]:
    dates = [point.date for point in points]
    samples: list[ThresholdExitSample] = []

    for buy_index, buy_point in enumerate(points):
        target_date = _add_years(buy_point.date, max_holding_years)
        max_sell_index = bisect_left(dates, target_date)
        if max_sell_index >= len(points):
            continue

        sell_point = points[max_sell_index]
        exit_reason = "max_holding"
        return_percent = round((sell_point.close / buy_point.close - 1) * 100, 6)

        for candidate in points[buy_index + 1 : max_sell_index + 1]:
            candidate_return = round(
                (candidate.close / buy_point.close - 1) * 100,
                6,
            )
            if candidate_return >= take_profit_percent:
                sell_point = candidate
                return_percent = candidate_return
                exit_reason = "take_profit"
                break
            if candidate_return <= -stop_loss_percent:
                sell_point = candidate
                return_percent = candidate_return
                exit_reason = "stop_loss"
                break

        samples.append(
            ThresholdExitSample(
                buy_date=buy_point.date,
                buy_close=buy_point.close,
                sell_date=sell_point.date,
                sell_close=sell_point.close,
                return_percent=return_percent,
                holding_days=(sell_point.date - buy_point.date).days,
                exit_reason=exit_reason,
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


def _summarize_threshold_exit(
    samples: list[ThresholdExitSample],
) -> ThresholdExitSummary:
    returns = [sample.return_percent for sample in samples]
    wins = sum(1 for value in returns if value > 0)
    take_profit_count = sum(
        1 for sample in samples if sample.exit_reason == "take_profit"
    )
    stop_loss_count = sum(1 for sample in samples if sample.exit_reason == "stop_loss")
    max_holding_count = sum(
        1 for sample in samples if sample.exit_reason == "max_holding"
    )
    holding_days = [sample.holding_days for sample in samples]

    return ThresholdExitSummary(
        sample_count=len(samples),
        average_return_percent=round(sum(returns) / len(returns), 6),
        median_return_percent=round(median(returns), 6),
        win_rate_percent=round(wins / len(returns) * 100, 6),
        min_return_percent=round(min(returns), 6),
        max_return_percent=round(max(returns), 6),
        take_profit_rate_percent=round(take_profit_count / len(samples) * 100, 6),
        stop_loss_rate_percent=round(stop_loss_count / len(samples) * 100, 6),
        max_holding_rate_percent=round(max_holding_count / len(samples) * 100, 6),
        average_holding_days=round(sum(holding_days) / len(holding_days), 6),
    )
