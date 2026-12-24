import numpy as np
import pytest
from computer_vision.preprocessing.channel_stats import compute_channel_stats


def test_compute_channel_stats():
    img = np.zeros((10, 10, 3), dtype=np.uint8)
    img[:, :, 2] = 200
    stats = compute_channel_stats(img)
    assert len(stats) == 3
    assert stats[0]["mean"] == 0.0 and stats[2]["mean"] == 200.0
    gray_stats = compute_channel_stats(np.full((8, 8), 50, dtype=np.uint8))
    assert len(gray_stats) == 1 and gray_stats[0]["std"] == 0.0
    with pytest.raises(ValueError):
        compute_channel_stats(np.array([]))
