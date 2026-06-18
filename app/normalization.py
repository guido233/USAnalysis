from app.models import NormalizedPoint, PricePoint


def normalize_series(
    series_by_id: dict[str, list[PricePoint]],
) -> dict[str, list[NormalizedPoint]]:
    normalized: dict[str, list[NormalizedPoint]] = {}

    for index_id, points in series_by_id.items():
        valid_points = sorted(
            (point for point in points if point.close > 0),
            key=lambda point: point.date,
        )
        if not valid_points:
            normalized[index_id] = []
            continue

        start_close = valid_points[0].close
        normalized[index_id] = [
            NormalizedPoint(
                date=point.date,
                close=point.close,
                normalized=round((point.close / start_close) * 100, 6),
            )
            for point in valid_points
        ]

    return normalized
