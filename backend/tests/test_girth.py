import pytest
from computer_vision.volume_calculation.girth import compute_girth_cm, exceeds_parcel_limit


def test_girth_calculations():
    res = compute_girth_cm(20, 50, 30)
    assert res == {"longest_cm": 50.0, "girth_cm": 100.0, "length_plus_girth_cm": 150.0}
    assert exceeds_parcel_limit(310.0) is True
    assert exceeds_parcel_limit(150.0) is False
    with pytest.raises(ValueError):
        compute_girth_cm(10, 0, 5)
