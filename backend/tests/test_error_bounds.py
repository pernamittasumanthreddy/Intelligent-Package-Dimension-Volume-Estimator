import pytest
from computer_vision.calibration.error_bounds import estimate_error_bounds


def test_estimate_error_bounds():
    cal = estimate_error_bounds(30.0, confidence=0.9, calibrated=True)
    uncal = estimate_error_bounds(30.0, confidence=0.5, calibrated=False)
    assert cal["lower_cm"] < 30.0 < cal["upper_cm"]
    assert uncal["relative_error_pct"] > cal["relative_error_pct"]
    with pytest.raises(ValueError):
        estimate_error_bounds(-5.0, confidence=0.8)
