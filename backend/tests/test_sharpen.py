import numpy as np
import pytest
from computer_vision.preprocessing.sharpen import apply_unsharp_mask


def test_unsharp_mask():
    img = np.full((50, 50, 3), 100, dtype=np.uint8)
    img[15:35, 15:35] = 200
    out = apply_unsharp_mask(img, strength=1.2)
    assert out.shape == img.shape and out.dtype == np.uint8
    with pytest.raises(ValueError):
        apply_unsharp_mask(img, strength=-0.5)
