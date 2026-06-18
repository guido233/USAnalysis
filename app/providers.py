import math
from datetime import date, timedelta
from typing import Protocol

from app.models import IndexDefinition, PricePoint, TimeSpan, resolve_period


class MarketDataProvider(Protocol):
    def fetch_prices(
        self,
        index: IndexDefinition,
        span: TimeSpan,
    ) -> list[PricePoint]:
        ...


class ProviderError(RuntimeError):
    pass


class SampleDataProvider:
    def __init__(self, as_of: date | None = None) -> None:
        self._as_of = as_of

    def fetch_prices(
        self,
        index: IndexDefinition,
        span: TimeSpan,
    ) -> list[PricePoint]:
        point_count = _sample_point_count(span)
        end_date = self._as_of or date.today()
        start_date = end_date - timedelta(days=point_count - 1)
        symbol_score = sum(ord(char) for char in index.symbol)
        base = 1000.0 + float(symbol_score % 750)
        drift = 0.00028 + float(symbol_score % 7) / 50000.0
        phase = float(symbol_score % 31)

        return [
            PricePoint(
                date=start_date + timedelta(days=offset),
                close=round(
                    base
                    * (
                        1
                        + drift * offset
                        + 0.025 * math.sin((offset + phase) / 7.0)
                        + 0.015 * math.sin((offset + phase) / 17.0)
                    ),
                    4,
                ),
            )
            for offset in range(point_count)
        ]


class YFinanceProvider:
    def __init__(self, fallback: MarketDataProvider | None = None) -> None:
        self._fallback = fallback

    def fetch_prices(
        self,
        index: IndexDefinition,
        span: TimeSpan,
    ) -> list[PricePoint]:
        try:
            import yfinance as yf
        except ModuleNotFoundError as exc:
            if self._fallback is not None:
                return self._fallback.fetch_prices(index, span)
            raise ProviderError("yfinance is not installed") from exc

        try:
            frame = yf.download(
                index.symbol,
                period=resolve_period(span),
                interval="1d",
                progress=False,
                auto_adjust=False,
                threads=False,
                multi_level_index=False,
            )
            close_series = _extract_close_series(frame, index.symbol)
        except Exception as exc:
            if self._fallback is not None:
                return self._fallback.fetch_prices(index, span)
            raise ProviderError(f"Failed to fetch {index.symbol}") from exc

        if frame.empty or close_series is None:
            if self._fallback is not None:
                return self._fallback.fetch_prices(index, span)
            return []

        points: list[PricePoint] = []
        for timestamp, close in close_series.dropna().items():
            close_value = float(close)
            if close_value <= 0:
                continue
            points.append(
                PricePoint(
                    date=timestamp.date(),
                    close=close_value,
                )
            )
        return _filter_points_for_span(points, span)


def create_provider(name: str | None) -> MarketDataProvider:
    normalized = (name or "yfinance").strip().lower()
    if normalized == "sample":
        return SampleDataProvider()
    if normalized == "yfinance":
        return YFinanceProvider(fallback=SampleDataProvider())
    raise ValueError(f"Unsupported data provider: {name}")


def _sample_point_count(span: TimeSpan) -> int:
    if span == TimeSpan.ONE_MONTH:
        return 31
    if span == TimeSpan.THREE_MONTHS:
        return 92
    if span == TimeSpan.SIX_MONTHS:
        return 183
    if span == TimeSpan.YEAR_TO_DATE:
        today = date.today()
        return max((today - date(today.year, 1, 1)).days + 1, 1)
    if span == TimeSpan.ONE_YEAR:
        return 365
    if span == TimeSpan.THREE_YEARS:
        return 365 * 3
    if span == TimeSpan.FIVE_YEARS:
        return 365 * 5
    if span == TimeSpan.TEN_YEARS:
        return 365 * 10
    if span == TimeSpan.TWENTY_YEARS:
        return 365 * 20
    if span == TimeSpan.THIRTY_YEARS:
        return 365 * 30
    if span == TimeSpan.MAX:
        return 365 * 50
    raise ValueError(f"Unsupported time span: {span}")


def _extract_close_series(frame, symbol: str):
    if "Close" not in frame:
        return None

    close = frame["Close"]
    if hasattr(close, "columns"):
        if symbol in close.columns:
            return close[symbol]
        return close.iloc[:, 0]
    return close


def _filter_points_for_span(
    points: list[PricePoint],
    span: TimeSpan,
) -> list[PricePoint]:
    years_by_span = {
        TimeSpan.TWENTY_YEARS: 20,
        TimeSpan.THIRTY_YEARS: 30,
    }
    years = years_by_span.get(span)
    if years is None or not points:
        return points

    end_date = max(point.date for point in points)
    start_date = end_date - timedelta(days=years * 365)
    return [point for point in points if point.date >= start_date]
