import pytest
from computer_vision.dimension_estimation.rounding import round_dimensions_for_carrier, round_up_to_step


def test_dimension_rounding():
    assert round_up_to_step(10.1, 0.5) == 10.5
    assert round_up_to_step(10.0, 1.0) == 10.0
    assert round_dimensions_for_carrier(22.1, 15.2, 8.9, 1.0) == (23.0, 16.0, 9.0)
    with pytest.raises(ValueError):
        round_up_to_step(-1, 1.0)
