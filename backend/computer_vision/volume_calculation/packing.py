"""Surface area, edge sum, and pallet packing estimators for boxes."""
from typing import Dict


def compute_box_surface_area_cm2(length_cm: float, width_cm: float, height_cm: float) -> float:
    if length_cm <= 0 or width_cm <= 0 or height_cm <= 0:
        raise ValueError('Box dimensions must be positive.')
    return round(2.0 * (length_cm * width_cm + length_cm * height_cm + width_cm * height_cm), 2)


def compute_edge_length_sum_cm(length_cm: float, width_cm: float, height_cm: float) -> float:
    if length_cm <= 0 or width_cm <= 0 or height_cm <= 0:
        raise ValueError('Box dimensions must be positive.')
    return round(length_cm + width_cm + height_cm, 2)


def estimate_pallet_fit(
    box_l_cm: float,
    box_w_cm: float,
    box_h_cm: float,
    pallet_l_cm: float = 120.0,
    pallet_w_cm: float = 80.0,
    max_stack_h_cm: float = 150.0,
) -> Dict[str, int]:
    """Estimate max axis-aligned boxes fitting on a Euro-pallet (120×80×150 cm default)."""
    if min(box_l_cm, box_w_cm, box_h_cm) <= 0:
        raise ValueError('Box dimensions must be positive.')
    fit_a = int(pallet_l_cm // box_l_cm) * int(pallet_w_cm // box_w_cm)
    fit_b = int(pallet_l_cm // box_w_cm) * int(pallet_w_cm // box_l_cm)
    per_layer = max(fit_a, fit_b)
    layers = int(max_stack_h_cm // box_h_cm)
    return {
        'per_layer': per_layer,
        'layers': layers,
        'total_boxes': per_layer * layers,
    }
