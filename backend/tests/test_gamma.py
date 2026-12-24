import numpy as np
import pytest
from computer_vision.preprocessing.gamma import apply_gamma


def test_apply_gamma():
    img = np.full((16, 16, 3), 100, dtype=np.uint8)
    brighter = apply_gamma(img, gamma=2.0)
    darker = apply_gamma(img, gamma=0.5)
    assert brighter.mean() > img.mean() > darker.mean()
    with pytest.raises(ValueError):
        apply_gamma(img, gamma=0.0)
