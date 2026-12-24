import pytest
from computer_vision.volume_calculation.packing import (
    compute_box_surface_area_cm2,
    compute_edge_length_sum_cm,
    estimate_pallet_fit,
)


def test_packing_helpers():
    assert compute_box_surface_area_cm2(10, 20, 30) == 2200.0
    assert compute_edge_length_sum_cm(10, 20, 30) == 60.0
    fit = estimate_pallet_fit(40, 30, 30, 120, 80, 150)
    assert fit['per_layer'] == 8
    assert fit['layers'] == 5
    assert fit['total_boxes'] == 40
    with pytest.raises(ValueError):
        estimate_pallet_fit(-1, 10, 10)
