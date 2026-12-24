import numpy as np
from computer_vision.segmentation.morph_ops import clean_binary_mask, fill_external_holes


def test_morph_ops():
    mask = np.zeros((100, 100), dtype=np.uint8)
    mask[20:80, 20:80] = 255
    mask[45:55, 45:55] = 0
    cleaned = clean_binary_mask(mask)
    filled = fill_external_holes(cleaned)
    assert filled[50, 50] == 255
