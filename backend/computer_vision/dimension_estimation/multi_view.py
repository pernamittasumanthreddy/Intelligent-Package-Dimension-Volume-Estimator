"""Multi-view dimension fusion helpers using confidence-weighted averaging."""

from __future__ import annotations

from collections.abc import Sequence


def fuse_weighted_estimates(estimates: Sequence[tuple[float, float]]) -> float:
    """Fuse ``(value_cm, confidence)`` pairs into a single weighted estimate."""
    if not estimates:
        raise ValueError("At least one estimate is required.")
    weighted_sum = 0.0
    total_weight = 0.0
    for value, weight in estimates:
        if value <= 0:
            raise ValueError("Dimension estimates must be positive.")
        w = max(0.0, float(weight))
        weighted_sum += float(value) * w
        total_weight += w
    if total_weight <= 0:
        return round(sum(v for v, _ in estimates) / len(estimates), 2)
    return round(weighted_sum / total_weight, 2)
