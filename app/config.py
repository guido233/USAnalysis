from pathlib import Path

import yaml

from app.models import IndexDefinition


DEFAULT_INDEX_CONFIG = Path(__file__).resolve().parent.parent / "config/indices.yml"


def load_indices(path: Path = DEFAULT_INDEX_CONFIG) -> list[IndexDefinition]:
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
