"""Consistent human-readable formatting helpers for calibrated dimensions."""
from . import UNIT_TO_CM


def from_cm(value_cm: float, unit: str = 'cm') -> float:
    u = (unit or 'cm').strip().lower()
    if u not in UNIT_TO_CM:
        raise ValueError(f'Unsupported unit "{unit}".')
    return float(value_cm) / UNIT_TO_CM[u]


def format_dimension(value_cm: float, unit: str = 'cm', decimals: int | None = None) -> str:
    converted = from_cm(value_cm, unit)
    d = decimals if decimals is not None else (0 if unit.lower() == 'mm' else 2)
    return f'{converted:.{d}f} {unit.lower()}'
