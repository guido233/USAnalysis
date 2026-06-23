from pathlib import Path

import yaml

from app.models import AssetDefinition, IndexDefinition


DEFAULT_INDEX_CONFIG = Path(__file__).resolve().parent.parent / "config/indices.yml"
DEFAULT_ASSET_CONFIG = Path(__file__).resolve().parent.parent / "config/assets.yml"


def load_indices(path: Path = DEFAULT_INDEX_CONFIG) -> list[IndexDefinition]:
    if path == DEFAULT_INDEX_CONFIG and DEFAULT_ASSET_CONFIG.exists():
        return [
            IndexDefinition(
                id=asset.id,
                name=asset.name,
                country=asset.region,
                symbol=asset.symbol,
            )
            for asset in load_assets(DEFAULT_ASSET_CONFIG)
            if asset.category == "index"
        ]

    payload = yaml.safe_load(path.read_text(encoding="utf-8")) or {}
    raw_indices = payload.get("indices", [])
    indices: list[IndexDefinition] = []
    seen: set[str] = set()

    for item in raw_indices:
        index = IndexDefinition(
            id=str(item["id"]),
            name=str(item["name"]),
            country=str(item["country"]),
            symbol=str(item["symbol"]),
        )
        if index.id in seen:
            raise ValueError(f"Duplicate index id: {index.id}")
        seen.add(index.id)
        indices.append(index)

    return indices


def load_assets(path: Path = DEFAULT_ASSET_CONFIG) -> list[AssetDefinition]:
    payload = yaml.safe_load(path.read_text(encoding="utf-8")) or {}
    raw_assets = payload.get("assets")
    if raw_assets is None:
        raw_assets = payload.get("indices", [])

    assets: list[AssetDefinition] = []
    seen: set[str] = set()

    for item in raw_assets:
        category = str(item.get("category", "index"))
        region = str(item.get("region", item.get("country", "")))
        asset = AssetDefinition(
            id=str(item["id"]),
            name=str(item["name"]),
            category=category,
            region=region,
            symbol=str(item["symbol"]),
        )
        if asset.id in seen:
            raise ValueError(f"Duplicate asset id: {asset.id}")
        seen.add(asset.id)
        assets.append(asset)

    return assets
