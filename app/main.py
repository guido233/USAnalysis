import os
from pathlib import Path
import logging
from collections.abc import Sequence

from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.cache import TTLCache
from app.config import load_indices
from app.models import IndexDefinition, NormalizedPoint, PricePoint, TimeSpan
from app.normalization import normalize_series
from app.providers import MarketDataProvider, create_provider


STATIC_DIR = Path(__file__).with_name("static")
LOGGER = logging.getLogger(__name__)


def create_app(
    indices: Sequence[IndexDefinition] | None = None,
    provider: MarketDataProvider | None = None,
    cache_ttl_seconds: int | None = None,
) -> FastAPI:
    configured_indices = list(indices) if indices is not None else load_indices()
    provider_name = os.getenv("USANALYSIS_DATA_PROVIDER", "yfinance")
    market_data = provider if provider is not None else create_provider(provider_name)
    ttl_seconds = cache_ttl_seconds or int(
        os.getenv("USANALYSIS_CACHE_TTL_SECONDS", "300")
    )
    cache: TTLCache[list[PricePoint]] = TTLCache(ttl_seconds=ttl_seconds)
    app = FastAPI(title="USAnalysis")
    app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

    @app.get("/")
    def get_frontend() -> FileResponse:
        return FileResponse(STATIC_DIR / "index.html")

    @app.get("/api/indices")
    def get_indices() -> dict[str, list[dict[str, str]]]:
        return {"indices": [_serialize_index(index) for index in configured_indices]}

    @app.get("/api/trends")
    def get_trends(
        ids: str = Query(..., description="Comma-separated index ids"),
        span: TimeSpan = Query(TimeSpan.ONE_YEAR),
    ) -> dict[str, object]:
        selected_ids = [item.strip() for item in ids.split(",") if item.strip()]
        selected_indices = _select_indices(configured_indices, selected_ids)
        series_by_id: dict[str, list[PricePoint]] = {}
        warnings: list[str] = []

        for index in selected_indices:
            cache_key = f"{index.id}:{span.value}"
            points = cache.get(cache_key)
            fetch_failed = False
            if points is None:
                try:
                    points = market_data.fetch_prices(index, span)
                except Exception as exc:
                    LOGGER.warning(
                        "Failed to fetch market data for %s",
                        index.id,
                        exc_info=True,
                    )
                    warnings.append(f"{index.id}: data unavailable")
                    points = []
                    fetch_failed = True
                if not fetch_failed:
                    cache.set(cache_key, points)
            if points:
                series_by_id[index.id] = points
            elif not fetch_failed:
                warnings.append(f"{index.id}: no data available")

        normalized = normalize_series(series_by_id)
        return {
            "span": span.value,
            "series": [
                _serialize_series(index, normalized.get(index.id, []))
                for index in selected_indices
                if index.id in normalized
            ],
            "warnings": warnings,
        }

    return app


def _select_indices(
    indices: Sequence[IndexDefinition],
    selected_ids: Sequence[str],
) -> list[IndexDefinition]:
    by_id = {index.id: index for index in indices}
    missing = [index_id for index_id in selected_ids if index_id not in by_id]
    if missing:
        raise HTTPException(
            status_code=400,
            detail=f"Unknown index ids: {', '.join(missing)}",
        )
    return [by_id[index_id] for index_id in selected_ids]


def _serialize_index(index: IndexDefinition) -> dict[str, str]:
    return {
        "id": index.id,
        "name": index.name,
        "country": index.country,
        "symbol": index.symbol,
    }


def _serialize_series(
    index: IndexDefinition,
    points: Sequence[NormalizedPoint],
) -> dict[str, object]:
    return {
        **_serialize_index(index),
        "points": [
            {
                "date": point.date.isoformat(),
                "close": point.close,
                "normalized": point.normalized,
            }
            for point in points
        ],
    }


app = create_app()
