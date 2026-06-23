from pathlib import Path

import pytest

from app.config import load_assets, load_indices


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


def test_load_assets_reads_mixed_asset_categories(tmp_path: Path) -> None:
    config_path = tmp_path / "assets.yml"
    config_path.write_text(
        """
assets:
  - id: aapl
    name: Apple
    category: stock
    region: United States
    symbol: AAPL
  - id: gold
    name: Gold Futures
    category: commodity
    region: Global
    symbol: GC=F
""".strip(),
        encoding="utf-8",
    )

    assets = load_assets(config_path)

    assert len(assets) == 2
    assert assets[0].id == "aapl"
    assert assets[0].category == "stock"
    assert assets[0].region == "United States"
    assert assets[0].symbol == "AAPL"
    assert assets[1].id == "gold"
    assert assets[1].category == "commodity"
    assert assets[1].region == "Global"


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


def test_load_assets_default_path_contains_multiple_asset_categories(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.chdir(tmp_path)

    assets = load_assets()

    categories = {asset.category for asset in assets}
    assert {"index", "stock", "commodity", "fx"} <= categories


def test_default_assets_use_historical_usd_cny_symbol() -> None:
    assets = load_assets()
    by_id = {asset.id: asset for asset in assets}

    assert "usdcnh" not in by_id
    assert by_id["usdcny"].name == "USD/CNY"
    assert by_id["usdcny"].symbol == "CNY=X"


def test_default_assets_include_major_us_and_china_stocks() -> None:
    assets = load_assets()
    us_stock_ids = {
        asset.id
        for asset in assets
        if asset.category == "stock" and asset.region == "United States"
    }
    china_stock_ids = {
        asset.id
        for asset in assets
        if asset.category == "stock" and asset.region == "China Mainland"
    }

    assert len(us_stock_ids) >= 40
    assert len(china_stock_ids) >= 35
    assert {"amzn", "googl", "meta", "jpm", "xom"} <= us_stock_ids
    assert {
        "cn_600519",
        "cn_300750",
        "cn_002594",
        "cn_600036",
        "cn_601318",
    } <= china_stock_ids
