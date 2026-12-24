"""Content density mass estimation helpers for conditional weight categorization."""
from typing import Dict
from . import CONTENT_DENSITY_KG_PER_LITRE


def list_density_profiles() -> Dict[str, float]:
    return dict(CONTENT_DENSITY_KG_PER_LITRE)


def estimate_mass_from_density(volume_litres: float, density_key: str) -> float:
    if volume_litres <= 0:
        raise ValueError('Volume must be positive.')
    if density_key not in CONTENT_DENSITY_KG_PER_LITRE:
        raise KeyError(f'Unknown content density profile "{density_key}".')
    return round(max(0.05, volume_litres * CONTENT_DENSITY_KG_PER_LITRE[density_key]), 3)
