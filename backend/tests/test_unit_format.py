import pytest
from computer_vision.calibration.unit_format import format_dimension, from_cm


def test_unit_formatting():
    assert from_cm(25.4, 'in') == pytest.approx(10.0)
    assert format_dimension(25.4, 'mm') == '254 mm'
    assert format_dimension(25.4, 'in') == '10.00 in'
    with pytest.raises(ValueError):
        from_cm(10, 'miles')
