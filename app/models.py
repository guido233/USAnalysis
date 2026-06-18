from dataclasses import dataclass
from enum import Enum


@dataclass(frozen=True)
class IndexDefinition:
    id: str
    name: str
    country: str
    symbol: str


class TimeSpan(str, Enum):
    ONE_MONTH = "1M"
    THREE_MONTHS = "3M"
    SIX_MONTHS = "6M"
    YEAR_TO_DATE = "YTD"
    ONE_YEAR = "1Y"
    THREE_YEARS = "3Y"
    FIVE_YEARS = "5Y"
    MAX = "MAX"
