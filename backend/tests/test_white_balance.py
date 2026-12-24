import numpy as np
import pytest
from computer_vision.preprocessing.white_balance import apply_grey_world_white_balance


def test_white_balance_reduces_color_cast():
    cast = np.full((60, 60, 3), [60, 120, 180], dtype=np.uint8)
    out = apply_grey_world_white_balance(cast)
    assert out.shape == cast.shape
    means = out.mean(axis=(0, 1))
    assert abs(means[0] - means[2]) < abs(60 - 180)
    with pytest.raises(ValueError):
        apply_grey_world_white_balance(np.array([]))
