import pytest
from computer_vision.calibration.card_presets import REFERENCE_OBJECT_PRESETS, get_reference_preset


def test_reference_presets():
    assert len(REFERENCE_OBJECT_PRESETS) >= 6
    a4 = get_reference_preset('a4_sheet')
    assert a4['width_cm'] == 29.7 and a4['height_cm'] == 21.0
    with pytest.raises(KeyError):
        get_reference_preset('unknown')
