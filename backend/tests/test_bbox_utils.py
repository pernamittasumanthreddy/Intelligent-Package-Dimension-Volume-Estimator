import pytest
from computer_vision.detection.bbox_utils import bbox_area, clamp_bbox, expand_bbox


def test_bbox_utils():
    assert clamp_bbox((-10, 5, 120, 100), 100, 80) == (0, 5, 100, 75)
    assert expand_bbox((10, 10, 20, 20), 5, 100, 100) == (5, 5, 30, 30)
    assert bbox_area((0, 0, 15, 20)) == 300
    assert bbox_area((0, 0, -5, 10)) == 0
    with pytest.raises(ValueError):
        clamp_bbox((0, 0, 10, 10), 0, 50)
