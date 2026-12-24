"""Carrier-compliant upward dimension rounding helpers."""
import math
from typing import Tuple


def round_up_to_step(value: float, step: float = 0.5) -> float:
    if value < 0 or step <= 0:
        raise ValueError('Value must be non-negative and step positive.')
    return round(math.ceil((value - 1e-9) / step) * step, 3)


def round_dimensions_for_carrier(
    length_cm: float, width_cm: float, height_cm: float, step_cm: float = 1.0
) -> Tuple[float, float, float]:
    return (
        round_up_to_step(length_cm, step_cm),
        round_up_to_step(width_cm, step_cm),
        round_up_to_step(height_cm, step_cm),
    )
