"""Validation helpers for ordered shipping tier volume/side thresholds."""

from __future__ import annotations

from collections.abc import Sequence


def validate_monotonic_thresholds(tiers: Sequence[dict[str, object]]) -> list[str]:
    """Return list of validation errors if shipping tier ceilings are not strictly ascending."""
    errors: list[str] = []
    if not tiers:
        return ["At least one shipping tier is required."]
    prev_vol = 0.0
    prev_side = 0.0
    for idx, tier in enumerate(tiers):
        name = str(tier.get("name") or f"tier_{idx + 1}")
        max_vol = float(tier.get("max_volume_cm3", 0))
        max_side = float(tier.get("max_side_cm", 0))
        if max_vol <= prev_vol:
            errors.append(f"{name}: max_volume_cm3 must exceed {prev_vol}.")
        if max_side <= prev_side:
            errors.append(f"{name}: max_side_cm must exceed {prev_side}.")
        prev_vol = max_vol
        prev_side = max_side
    return errors
