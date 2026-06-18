from pathlib import Path

import pytest

from app.config import load_indices


def test_load_indices_reads_configured_indices(tmp_path: Path) -> None:
    config_path = tmp_path / "indices.yml"
    config_path.write_text(
        """
indices:
  - id: sp500
    name: S&P 500
    country: United States
    symbol: ^GSPC
""".strip(),
        encoding="utf-8",
    )

    indices = load_indices(config_path)

    assert len(indices) == 1
    assert indices[0].id == "sp500"
    assert indices[0].name == "S&P 500"
    assert indices[0].country == "United States"
    assert indices[0].symbol == "^GSPC"


def test_load_indices_rejects_duplicate_ids(tmp_path: Path) -> None:
    config_path = tmp_path / "indices.yml"
    config_path.write_text(
        """
indices:
  - id: sp500
    name: S&P 500
    country: United States
    symbol: ^GSPC
  - id: sp500
    name: Duplicate
    country: United States
    symbol: DUP
""".strip(),
        encoding="utf-8",
    )

    with pytest.raises(ValueError, match="Duplicate index id"):
        load_indices(config_path)


def test_load_indices_default_path_is_not_cwd_dependent(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.chdir(tmp_path)

    indices = load_indices()

    assert indices[0].id == "sp500"
