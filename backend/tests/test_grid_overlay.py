import numpy as np
import pytest
from computer_vision.visualization.grid_overlay import draw_measurement_grid


def test_draw_measurement_grid():
    img = np.zeros((200, 200, 3), dtype=np.uint8)
    out = draw_measurement_grid(img, spacing_px=50, alpha=0.5)
    assert out.shape == img.shape and out.sum() > 0
    with pytest.raises(ValueError):
        draw_measurement_grid(img, spacing_px=2)
