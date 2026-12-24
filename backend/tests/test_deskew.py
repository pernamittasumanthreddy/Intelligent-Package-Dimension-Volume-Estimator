import cv2
import numpy as np
from computer_vision.preprocessing.deskew import estimate_skew_angle, rotate_image_bound


def test_deskew_bounds_and_angle():
    img = np.zeros((200, 300, 3), dtype=np.uint8)
    cv2.rectangle(img, (60, 60), (240, 140), (220, 220, 220), -1)
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    assert abs(estimate_skew_angle(gray)) <= 45.0
    rot, applied = rotate_image_bound(img, 15.0)
    assert applied == 15.0
    assert rot.shape[0] >= img.shape[0] and rot.shape[1] >= img.shape[1]
