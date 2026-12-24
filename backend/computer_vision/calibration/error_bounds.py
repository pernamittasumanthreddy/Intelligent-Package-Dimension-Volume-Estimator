"""Uncertainty interval helpers for calibrated package dimensions."""

from __future__ import annotations


def estimate_error_bounds(
    value_cm: float,
    confidence: float,
    calibrated: bool = True,
) -> dict[str, float]:
    """Compute a conservative +/- uncertainty range around a dimension estimate."""
    if value_cm < 0:
        raise ValueError("value_cm must be non-negative.")
    conf = max(0.0, min(1.0, float(confidence)))
    base_pct = 0.03 if calibrated else 0.25
    rel_error = round(base_pct + (1.0 - conf) * 0.15, 4)
    delta = round(value_cm * rel_error, 2)
    return {
        "value_cm": round(float(value_cm), 2),
        "lower_cm": round(max(0.0, value_cm - delta), 2),
        "upper_cm": round(value_cm + delta, 2),
        "relative_error_pct": round(rel_error * 100.0, 1),
    }
