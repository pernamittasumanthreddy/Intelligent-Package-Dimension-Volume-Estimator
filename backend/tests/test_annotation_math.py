from computer_vision.visualization.annotation_math import clamp_label_origin, segment_midpoint


def test_annotation_math():
    assert segment_midpoint((10, 20), (30, 60)) == (20, 40)
    assert clamp_label_origin((-10, 2), 80, 14, 200, 100) == (2, 16)
    assert clamp_label_origin((190, 120), 80, 14, 200, 100) == (118, 96)
