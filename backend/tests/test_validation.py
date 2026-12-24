import pytest
from measurements.validation import validate_calibration_payload


def test_validate_calibration_payload():
    card = validate_calibration_payload("reference_card")
    assert card["reference_cm"] is None
    manual = validate_calibration_payload("known_width", 10, "in")
    assert manual["reference_cm"] == 25.4
    with pytest.raises(ValueError):
        validate_calibration_payload("known_width", None, "cm")
    with pytest.raises(ValueError):
        validate_calibration_payload("known_width", 20, "m")
    with pytest.raises(ValueError):
        validate_calibration_payload("magic_mode")
