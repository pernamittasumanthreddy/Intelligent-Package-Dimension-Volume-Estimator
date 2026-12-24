import cv2
import numpy as np
import pytest
from computer_vision.detection.aspect_ratio import compute_aspect_ratio, compute_circularity, compute_extent


def test_shape_descriptors():
    canvas = np.zeros((200, 200), dtype=np.uint8)
    cv2.circle(canvas, (100, 100), 50, 255, -1)
    cnts, _ = cv2.findContours(canvas, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    assert compute_circularity(cnts[0]) > 0.85
    assert 0.70 < compute_extent(cnts[0]) < 0.85
    assert compute_aspect_ratio(20, 40) == 2.0
    with pytest.raises(ValueError):
        compute_aspect_ratio(0, 10)
