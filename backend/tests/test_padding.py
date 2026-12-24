import numpy as np
import pytest
from computer_vision.preprocessing.padding import letterbox_square


def test_letterbox_square():
    wide = np.full((100, 200, 3), 180, dtype=np.uint8)
    sq = letterbox_square(wide, size=224)
    assert sq.shape == (224, 224, 3)
    with pytest.raises(ValueError):
        letterbox_square(wide, size=4)
