from computer_vision.detection.orientation import classify_alignment, normalize_orientation_deg


def test_orientation_helpers():
    assert normalize_orientation_deg(-10.0, 200, 100) == -10.0
    assert normalize_orientation_deg(-10.0, 100, 200) == 80.0
    assert classify_alignment(2.0) == 'aligned_horizontal'
    assert classify_alignment(88.0) == 'aligned_vertical'
    assert classify_alignment(35.0) == 'rotated_oblique'
