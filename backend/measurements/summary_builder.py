"""Human-readable summary formatting helpers for measurement results."""

from __future__ import annotations


def build_measurement_headline(
    length_cm: float | None,
    width_cm: float | None,
    height_cm: float | None,
    category: str | None = None,
) -> str:
    """Build a compact dimension summary string suitable for notifications and exports."""
    if None in (length_cm, width_cm, height_cm):
        return "Pending calibration"
    dims = f"{float(length_cm):.1f} x {float(width_cm):.1f} x {float(height_cm):.1f} cm"
    if category and category.strip():
        return f"{dims} ({category.strip()})"
    return dims
