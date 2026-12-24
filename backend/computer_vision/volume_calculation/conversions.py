"""Exact geometric volume unit conversions (cm3, L, m3, in3, ft3)."""

VOLUME_TO_LITRES = {
    'cm3': 0.001,
    'l': 1.0,
    'litres': 1.0,
    'm3': 1000.0,
    'in3': 0.016387064,
    'ft3': 28.316846592,
}


def convert_volume_value(value: float, from_unit: str, to_unit: str) -> float:
    f_u = (from_unit or '').strip().lower()
    t_u = (to_unit or '').strip().lower()
    if f_u not in VOLUME_TO_LITRES or t_u not in VOLUME_TO_LITRES:
        raise ValueError(f'Unsupported volume unit conversion: {from_unit} -> {to_unit}.')
    litres = float(value) * VOLUME_TO_LITRES[f_u]
    return round(litres / VOLUME_TO_LITRES[t_u], 6)
