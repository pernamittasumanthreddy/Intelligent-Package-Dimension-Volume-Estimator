import pytest
from computer_vision.volume_calculation.conversions import convert_volume_value


def test_volume_conversions():
    assert convert_volume_value(1000, 'cm3', 'l') == 1.0
    assert convert_volume_value(1, 'm3', 'l') == 1000.0
    assert convert_volume_value(1, 'ft3', 'l') == pytest.approx(28.316847, abs=1e-4)
    with pytest.raises(ValueError):
        convert_volume_value(5, 'gallons', 'l')
