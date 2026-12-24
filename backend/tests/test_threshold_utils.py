import numpy as np
import pytest
from computer_vision.segmentation.threshold_utils import compute_threshold_mask


def test_compute_threshold_mask():
    img = np.full((60, 60), 230, dtype=np.uint8)
    img[15:45, 15:45] = 40
    for method in ("otsu", "triangle", "adaptive"):
        mask = compute_threshold_mask(img, method=method, invert=True)
        assert mask.shape == img.shape
        assert set(np.unique(mask)).issubset({0, 255})
    with pytest.raises(ValueError):
        compute_threshold_mask(img, method="unknown")
