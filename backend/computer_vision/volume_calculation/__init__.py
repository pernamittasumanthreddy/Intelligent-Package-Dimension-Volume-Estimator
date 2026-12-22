"""Exact volume, volumetric weight, and conditional weight-category calculations."""
from dataclasses import dataclass, asdict
from typing import Optional, Dict, Any


DEFAULT_DIM_WEIGHT_DIVISOR = 5000.0  # Standard courier IATA cm^3 / kg divisor


@dataclass
class VolumeMetrics:
    volume_cm3: float
    volume_litres: float
    girth_cm: float
    length_plus_girth_cm: float
    dim_weight_kg: float
    weight_category: Optional[str]
    weight_basis: str

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


def classify_weight_category(weight_kg: float) -> str:
    if weight_kg <= 0.5:
        return 'Ultra-Light (≤ 0.5 kg)'
    if weight_kg <= 2.0:
        return 'Light (0.5 – 2 kg)'
    if weight_kg <= 5.0:
        return 'Standard (2 – 5 kg)'
    if weight_kg <= 15.0:
        return 'Heavy (5 – 15 kg)'
    if weight_kg <= 30.0:
        return 'Very Heavy (15 – 30 kg)'
    return 'Freight (> 30 kg)'


CONTENT_DENSITY_KG_PER_LITRE = {
    'empty_or_foam': 0.06,
    'apparel_textiles': 0.22,
    'consumer_goods': 0.35,
    'electronics': 0.55,
    'books_paper': 0.78,
    'dense_hardware': 1.15,
}


def calculate_volume(
    length_cm: float,
    width_cm: float,
    height_cm: float,
    user_weight_kg: Optional[float] = None,
    content_density_key: Optional[str] = None,
    dim_divisor: float = DEFAULT_DIM_WEIGHT_DIVISOR,
) -> VolumeMetrics:
    """
    Calculate exact geometric volume = Length × Width × Height.
    Weight category is ONLY populated when the user supplies actual weight or content density.
    """
    if length_cm <= 0 or width_cm <= 0 or height_cm <= 0:
        raise ValueError('Package dimensions must all be positive numbers.')

    volume_cm3 = length_cm * width_cm * height_cm
    volume_litres = volume_cm3 / 1000.0
    dims = sorted([length_cm, width_cm, height_cm], reverse=True)
    girth_cm = 2.0 * (dims[1] + dims[2])
    length_plus_girth = dims[0] + girth_cm
    dim_weight_kg = volume_cm3 / dim_divisor

    weight_category: Optional[str] = None
    weight_basis = 'Not provided — supply actual weight or content type to estimate weight category.'

    if user_weight_kg is not None and user_weight_kg > 0:
        billable = max(user_weight_kg, dim_weight_kg)
        weight_category = classify_weight_category(billable)
        weight_basis = f'User-reported weight ({user_weight_kg:.2f} kg) vs dimensional weight ({dim_weight_kg:.2f} kg).'
    elif content_density_key and content_density_key in CONTENT_DENSITY_KG_PER_LITRE:
        density = CONTENT_DENSITY_KG_PER_LITRE[content_density_key]
        approx_kg = max(0.1, volume_litres * density)
        weight_category = classify_weight_category(approx_kg)
        label = content_density_key.replace('_', ' ').title()
        weight_basis = f'Estimated ~{approx_kg:.2f} kg using user-selected content profile "{label}" ({density} kg/L).'

    return VolumeMetrics(
        volume_cm3=round(volume_cm3, 2),
        volume_litres=round(volume_litres, 4),
        girth_cm=round(girth_cm, 2),
        length_plus_girth_cm=round(length_plus_girth, 2),
        dim_weight_kg=round(dim_weight_kg, 2),
        weight_category=weight_category,
        weight_basis=weight_basis,
    )
