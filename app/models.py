from datetime import date
from dataclasses import dataclass
from enum import Enum
from typing import Any


@dataclass(frozen=True)
class AssetDefinition:
    id: str
    name: str
    category: str
    region: str
    symbol: str


@dataclass(frozen=True)
class IndexDefinition:
    id: str
    name: str
    country: str
    symbol: str

    @property
    def category(self) -> str:
        return "index"

    @property
    def region(self) -> str:
        return self.country


@dataclass(frozen=True)
class PricePoint:
    date: date
    close: float


@dataclass(frozen=True)
class NormalizedPoint:
    date: date
    close: float
    normalized: float


class TimeSpan(str, Enum):
    ONE_MONTH = "1M"
    THREE_MONTHS = "3M"
    SIX_MONTHS = "6M"
    YEAR_TO_DATE = "YTD"
    ONE_YEAR = "1Y"
    THREE_YEARS = "3Y"
    FIVE_YEARS = "5Y"
    TEN_YEARS = "10Y"
    TWENTY_YEARS = "20Y"
    THIRTY_YEARS = "30Y"
    MAX = "MAX"


_PERIOD_BY_SPAN = {
    TimeSpan.ONE_MONTH: "1mo",
    TimeSpan.THREE_MONTHS: "3mo",
    TimeSpan.SIX_MONTHS: "6mo",
    TimeSpan.YEAR_TO_DATE: "ytd",
    TimeSpan.ONE_YEAR: "1y",
    TimeSpan.THREE_YEARS: "3y",
    TimeSpan.FIVE_YEARS: "5y",
    TimeSpan.TEN_YEARS: "10y",
    TimeSpan.TWENTY_YEARS: "max",
    TimeSpan.THIRTY_YEARS: "max",
    TimeSpan.MAX: "max",
}


def resolve_period(span: TimeSpan | str | Any) -> str:
    try:
        parsed = span if isinstance(span, TimeSpan) else TimeSpan(str(span))
    except ValueError as exc:
        raise ValueError(f"Unsupported time span: {span}") from exc

    return _PERIOD_BY_SPAN[parsed]
