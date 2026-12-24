from computer_vision.calibration.validators import validate_px_per_cm


def test_validate_px_per_cm():
    assert not validate_px_per_cm(None)['valid']
    assert not validate_px_per_cm(0)['valid']
    assert validate_px_per_cm(28.5)['valid'] and len(validate_px_per_cm(28.5)['warnings']) == 0
    assert len(validate_px_per_cm(1.0)['warnings']) == 1
    assert len(validate_px_per_cm(500.0)['warnings']) == 1
