from computer_vision.classification.threshold_validator import validate_monotonic_thresholds


def test_validate_monotonic_thresholds():
    valid = [
        {"name": "Small", "max_volume_cm3": 5000, "max_side_cm": 30},
        {"name": "Medium", "max_volume_cm3": 25000, "max_side_cm": 55},
    ]
    assert validate_monotonic_thresholds(valid) == []
    bad = [
        {"name": "Small", "max_volume_cm3": 10000, "max_side_cm": 40},
        {"name": "Medium", "max_volume_cm3": 8000, "max_side_cm": 35},
    ]
    errors = validate_monotonic_thresholds(bad)
    assert len(errors) == 2
