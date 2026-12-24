import numpy as np
import pytest
from computer_vision.detection.edge_density import compute_edge_density


def test_compute_edge_density():
    flat = np.full((64, 64, 3), 120, dtype=np.uint8)
    box = flat.copy()
    box[16:48, 16:48] = 20
    assert compute_edge_density(flat) == 0.0
    assert compute_edge_density(box) > 0.01
    with pytest.raises(ValueError):
        compute_edge_density(np.array([], dtype=np.uint8))
