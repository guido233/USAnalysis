from app.cache import TTLCache


def test_ttl_cache_returns_stored_value_before_expiry() -> None:
    now = 1000.0
    cache = TTLCache[str](ttl_seconds=60, time_fn=lambda: now)

    cache.set("sp500:1y", "cached")

    assert cache.get("sp500:1y") == "cached"


def test_ttl_cache_removes_expired_value() -> None:
    now = 1000.0

    def time_fn() -> float:
        return now

    cache = TTLCache[str](ttl_seconds=60, time_fn=time_fn)
    cache.set("sp500:1y", "cached")
    now = 1061.0

    assert cache.get("sp500:1y") is None
    assert cache.get("sp500:1y") is None
