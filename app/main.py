import os
from pathlib import Path
import logging
from collections.abc import Sequence

from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.cache import TTLCache
from app.config import load_assets
from app.models import AssetDefinition, IndexDefinition, NormalizedPoint, PricePoint, TimeSpan
from app.normalization import normalize_series
from app.providers import MarketDataProvider, create_provider
from app.simulation import (
    HoldReturnSimulation,
    ThresholdExitSimulation,
    simulate_hold_returns,
    simulate_threshold_exit_returns,
)


STATIC_DIR = Path(__file__).with_name("static")
LOGGER = logging.getLogger(__name__)


def create_app(
    indices: Sequence[AssetDefinition | IndexDefinition] | None = None,
    provider: MarketDataProvider | None = None,
    cache_ttl_seconds: int | None = None,
) -> FastAPI:
    configured_assets = list(indices) if indices is not None else load_assets()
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
        return {
            "indices": [
                _serialize_index(asset)
                for asset in configured_assets
                if _asset_category(asset) == "index"
            ]
        }

    @app.get("/api/assets")
    def get_assets() -> dict[str, list[dict[str, str]]]:
        return {"assets": [_serialize_asset(asset) for asset in configured_assets]}

    @app.get("/api/trends")
    def get_trends(
        ids: str = Query(..., description="Comma-separated index ids"),
        span: TimeSpan = Query(TimeSpan.ONE_YEAR),
    ) -> dict[str, object]:
        selected_ids = [item.strip() for item in ids.split(",") if item.strip()]
        selected_assets = _select_assets(configured_assets, selected_ids)
        series_by_id: dict[str, list[PricePoint]] = {}
        warnings: list[str] = []

        for asset in selected_assets:
            cache_key = f"{asset.id}:{span.value}"
            points = cache.get(cache_key)
            fetch_failed = False
            if points is None:
                try:
                    points = market_data.fetch_prices(asset, span)
                except Exception as exc:
                    LOGGER.warning(
                        "Failed to fetch market data for %s",
                        asset.id,
                        exc_info=True,
                    )
                    warnings.append(f"{asset.id}: data unavailable")
                    points = []
                    fetch_failed = True
                if not fetch_failed:
                    cache.set(cache_key, points)
            if points:
                series_by_id[asset.id] = points
            elif not fetch_failed:
                warnings.append(f"{asset.id}: no data available")

        normalized = normalize_series(series_by_id)
        return {
            "span": span.value,
            "series": [
                _serialize_series(asset, normalized.get(asset.id, []))
                for asset in selected_assets
                if asset.id in normalized
            ],
            "warnings": warnings,
        }

    @app.get("/api/simulations/hold-return")
    def get_hold_return_simulation(
        id: str = Query(..., description="Index id to simulate"),
        sample_count: int = Query(500, ge=1, le=5000),
        holding_years: int = Query(1, ge=1, le=30),
        seed: int | None = Query(None),
    ) -> dict[str, object]:
        index = _select_assets(configured_assets, [id])[0]
        cache_key = f"{index.id}:{TimeSpan.MAX.value}"
        points = cache.get(cache_key)
        if points is None:
            try:
                points = market_data.fetch_prices(index, TimeSpan.MAX)
            except Exception as exc:
                LOGGER.warning(
                    "Failed to fetch market data for %s",
                    index.id,
                    exc_info=True,
                )
                raise HTTPException(
                    status_code=503,
                    detail=f"{index.id}: data unavailable",
                ) from exc
            cache.set(cache_key, points)

        if not points:
            raise HTTPException(
                status_code=400,
                detail=f"{index.id}: no data available",
            )

        try:
            simulation = simulate_hold_returns(
                points,
                sample_count=sample_count,
                holding_years=holding_years,
                seed=seed,
            )
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

        return _serialize_hold_return_simulation(
            index=index,
            points=points,
            simulation=simulation,
            sample_count=sample_count,
            holding_years=holding_years,
            seed=seed,
        )

    @app.get("/api/simulations/threshold-exit")
    def get_threshold_exit_simulation(
        id: str = Query(..., description="Asset id to simulate"),
        sample_count: int = Query(500, ge=1, le=5000),
        take_profit_percent: float = Query(10.0, gt=0),
        stop_loss_percent: float = Query(10.0, gt=0),
        max_holding_years: int = Query(1, ge=1, le=30),
        seed: int | None = Query(None),
    ) -> dict[str, object]:
        asset = _select_assets(configured_assets, [id])[0]
        cache_key = f"{asset.id}:{TimeSpan.MAX.value}"
        points = cache.get(cache_key)
        if points is None:
            try:
                points = market_data.fetch_prices(asset, TimeSpan.MAX)
            except Exception as exc:
                LOGGER.warning(
                    "Failed to fetch market data for %s",
                    asset.id,
                    exc_info=True,
                )
                raise HTTPException(
                    status_code=503,
                    detail=f"{asset.id}: data unavailable",
                ) from exc
            cache.set(cache_key, points)

        if not points:
            raise HTTPException(
                status_code=400,
                detail=f"{asset.id}: no data available",
            )

        try:
            simulation = simulate_threshold_exit_returns(
                points,
                sample_count=sample_count,
                take_profit_percent=take_profit_percent,
                stop_loss_percent=stop_loss_percent,
                max_holding_years=max_holding_years,
                seed=seed,
            )
        except ValueError as exc:
            raise HTTPException(status_code=400, detail=str(exc)) from exc

        return _serialize_threshold_exit_simulation(
            asset=asset,
            points=points,
            simulation=simulation,
            sample_count=sample_count,
            take_profit_percent=take_profit_percent,
            stop_loss_percent=stop_loss_percent,
            max_holding_years=max_holding_years,
            seed=seed,
        )

    return app


def _select_indices(
    indices: Sequence[AssetDefinition | IndexDefinition],
    selected_ids: Sequence[str],
) -> list[AssetDefinition | IndexDefinition]:
    return _select_assets(indices, selected_ids)


def _select_assets(
    assets: Sequence[AssetDefinition | IndexDefinition],
    selected_ids: Sequence[str],
) -> list[AssetDefinition | IndexDefinition]:
    by_id = {asset.id: asset for asset in assets}
    missing = [asset_id for asset_id in selected_ids if asset_id not in by_id]
    if missing:
        raise HTTPException(
            status_code=400,
            detail=f"Unknown index ids: {', '.join(missing)}",
        )
    return [by_id[asset_id] for asset_id in selected_ids]


def _serialize_index(index: AssetDefinition | IndexDefinition) -> dict[str, str]:
    return {
        "id": index.id,
        "name": index.name,
        "country": _asset_region(index),
        "symbol": index.symbol,
    }


def _serialize_asset(asset: AssetDefinition | IndexDefinition) -> dict[str, str]:
    return {
        "id": asset.id,
        "name": asset.name,
        "category": _asset_category(asset),
        "region": _asset_region(asset),
        "symbol": asset.symbol,
    }


def _serialize_series(
    index: AssetDefinition | IndexDefinition,
    points: Sequence[NormalizedPoint],
) -> dict[str, object]:
    return {
        **_serialize_asset(index),
        "points": [
            {
                "date": point.date.isoformat(),
                "close": point.close,
                "normalized": point.normalized,
            }
            for point in points
        ],
    }


def _serialize_hold_return_simulation(
    index: AssetDefinition | IndexDefinition,
    points: Sequence[PricePoint],
    simulation: HoldReturnSimulation,
    sample_count: int,
    holding_years: int,
    seed: int | None,
) -> dict[str, object]:
    valid_points = sorted(
        (point for point in points if point.close > 0),
        key=lambda point: point.date,
    )
    summary = simulation.summary

    return {
        "index": _serialize_index(index),
        "parameters": {
            "sample_count": sample_count,
            "holding_years": holding_years,
            "seed": seed,
        },
        "data_range": {
            "start": valid_points[0].date.isoformat(),
            "end": valid_points[-1].date.isoformat(),
        },
        "summary": {
            "sample_count": summary.sample_count,
            "average_return_percent": summary.average_return_percent,
            "median_return_percent": summary.median_return_percent,
            "win_rate_percent": summary.win_rate_percent,
            "min_return_percent": summary.min_return_percent,
            "max_return_percent": summary.max_return_percent,
        },
        "samples": [
            {
                "buy_date": sample.buy_date.isoformat(),
                "sell_date": sample.sell_date.isoformat(),
                "buy_close": sample.buy_close,
                "sell_close": sample.sell_close,
                "return_percent": sample.return_percent,
            }
            for sample in simulation.samples
        ],
    }


def _serialize_threshold_exit_simulation(
    asset: AssetDefinition | IndexDefinition,
    points: Sequence[PricePoint],
    simulation: ThresholdExitSimulation,
    sample_count: int,
    take_profit_percent: float,
    stop_loss_percent: float,
    max_holding_years: int,
    seed: int | None,
) -> dict[str, object]:
    valid_points = sorted(
        (point for point in points if point.close > 0),
        key=lambda point: point.date,
    )
    summary = simulation.summary

    return {
        "index": _serialize_index(asset),
        "parameters": {
            "sample_count": sample_count,
            "take_profit_percent": take_profit_percent,
            "stop_loss_percent": stop_loss_percent,
            "max_holding_years": max_holding_years,
            "seed": seed,
        },
        "data_range": {
            "start": valid_points[0].date.isoformat(),
            "end": valid_points[-1].date.isoformat(),
        },
        "summary": {
            "sample_count": summary.sample_count,
            "average_return_percent": summary.average_return_percent,
            "median_return_percent": summary.median_return_percent,
            "win_rate_percent": summary.win_rate_percent,
            "min_return_percent": summary.min_return_percent,
            "max_return_percent": summary.max_return_percent,
            "take_profit_rate_percent": summary.take_profit_rate_percent,
            "stop_loss_rate_percent": summary.stop_loss_rate_percent,
            "max_holding_rate_percent": summary.max_holding_rate_percent,
            "average_holding_days": summary.average_holding_days,
        },
        "samples": [
            {
                "buy_date": sample.buy_date.isoformat(),
                "sell_date": sample.sell_date.isoformat(),
                "buy_close": sample.buy_close,
                "sell_close": sample.sell_close,
                "return_percent": sample.return_percent,
                "holding_days": sample.holding_days,
                "exit_reason": sample.exit_reason,
            }
            for sample in simulation.samples
        ],
    }


def _asset_category(asset: AssetDefinition | IndexDefinition) -> str:
    return getattr(asset, "category", "index")


def _asset_region(asset: AssetDefinition | IndexDefinition) -> str:
    return getattr(asset, "region", getattr(asset, "country", ""))


app = create_app()
