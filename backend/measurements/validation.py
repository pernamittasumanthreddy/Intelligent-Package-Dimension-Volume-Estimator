"""Cross-field validation for measurement calibration requests."""

from __future__ import annotations

ALLOWED_CALIBRATION_MODES = frozenset({"reference_card", "known_width", "known_length", "known_height"})
UNIT_TO_CM = {"mm": 0.1, "cm": 1.0, "m": 100.0, "in": 2.54}


def validate_calibration_payload(
    mode: str,
    reference_value: float | None = None,
    unit: str = "cm",
) -> dict[str, object]:
    """Validate calibration mode, unit, and required reference value, returning cm equivalent."""
    clean_mode = (mode or "reference_card").strip().lower()
    if clean_mode not in ALLOWED_CALIBRATION_MODES:
        raise ValueError(f"Unsupported calibration mode: {mode!r}")
    clean_unit = (unit or "cm").strip().lower()
    if clean_unit not in UNIT_TO_CM:
        raise ValueError(f"Unsupported measurement unit: {unit!r}")
    if clean_mode == "reference_card":
        return {"mode": clean_mode, "unit": clean_unit, "reference_cm": None}
    if reference_value is None or float(reference_value) <= 0:
        raise ValueError("A positive reference dimension is required for manual calibration.")
    ref_cm = round(float(reference_value) * UNIT_TO_CM[clean_unit], 4)
    if ref_cm > 1000.0:
        raise ValueError("Reference dimension exceeds the supported 1000 cm upper bound.")
    return {"mode": clean_mode, "unit": clean_unit, "reference_cm": ref_cm}
