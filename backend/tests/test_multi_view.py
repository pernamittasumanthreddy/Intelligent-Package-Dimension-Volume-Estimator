import pytest
from computer_vision.dimension_estimation.multi_view import fuse_weighted_estimates


def test_fuse_weighted_estimates():
    fused = fuse_weighted_estimates([(20.0, 0.9), (24.0, 0.1)])
    assert fused == 20.4
    assert fuse_weighted_estimates([(10.0, 0.0), (20.0, 0.0)]) == 15.0
    with pytest.raises(ValueError):
        fuse_weighted_estimates([])
    with pytest.raises(ValueError):
        fuse_weighted_estimates([(-2.0, 0.5)])
