"""Safe statistical aggregation helpers for analytics endpoints."""

from __future__ import annotations

from collections.abc import Sequence


def safe_percentage(part: float, total: float, precision: int = 1) -> float:
    """Return ``(part / total) * 100`` rounded safely, returning 0.0 when total <= 0."""
    if total <= 0:
        return 0.0
    return round((float(part) / float(total)) * 100.0, precision)


def moving_average(values: Sequence[float], window: int = 3) -> list[float]:
    """Compute a trailing simple moving average over a sequence of numbers."""
    if window < 1:
        raise ValueError("window must be at least 1.")
    if not values:
        return []
    result: list[float] = []
    for idx in range(len(values)):
        start = max(0, idx - window + 1)
        slice_vals = values[start : idx + 1]
        result.append(round(sum(slice_vals) / len(slice_vals), 3))
    return result


def bucket_histogram(values: Sequence[float], edges: Sequence[float]) -> list[dict[str, object]]:
    """Group numeric values into consecutive half-open bins defined by sorted ``edges``."""
    if len(edges) < 2 or list(edges) != sorted(edges):
        raise ValueError("edges must contain at least two sorted boundary values.")
    bins: list[dict[str, object]] = []
    for i in range(len(edges) - 1):
        low, high = edges[i], edges[i + 1]
        is_last = i == len(edges) - 2
        if is_last:
            count = sum(1 for v in values if low <= v <= high)
        else:
            count = sum(1 for v in values if low <= v < high)
        bins.append({"min": low, "max": high, "count": count})
    return bins
