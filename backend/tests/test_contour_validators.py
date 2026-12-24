import numpy as np
from computer_vision.detection.validators import compute_solidity, is_valid_package_contour, touches_image_border


def test_contour_validators():
    square = np.array([[[50, 50]], [[200, 50]], [[200, 200]], [[50, 200]]], dtype=np.int32)
    assert compute_solidity(square) == 1.0
    assert not touches_image_border((50, 50, 150, 150), (400, 400))
    assert touches_image_border((0, 50, 150, 150), (400, 400))
    assert is_valid_package_contour(square, (400, 400))
