"""Courier girth and length-plus-girth calculation helpers."""

from __future__ import annotations


def compute_girth_cm(length_cm: float, width_cm: float, height_cm: float) -> dict[str, float]:
    """Sort box sides so longest is length, then compute girth = 2*(W + H) and L + girth."""
    dims = sorted([float(length_cm), float(width_cm), float(height_cm)], reverse=True)
    if dims[-1] <= 0:
        raise ValueError("All package dimensions must be positive.")
    longest, side_a, side_b = dims
    girth = 2.0 * (side_a + side_b)
    return {
        "longest_cm": round(longest, 2),
        "girth_cm": round(girth, 2),
        "length_plus_girth_cm": round(longest + girth, 2),
    }


def exceeds_parcel_limit(length_plus_girth_cm: float, max_limit_cm: float = 300.0) -> bool:
    """Return True when length + girth exceeds a carrier parcel limit."""
    return float(length_plus_girth_cm) > float(max_limit_cm)
