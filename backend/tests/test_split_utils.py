import numpy as np
import pytest
from computer_vision.model_training.split_utils import compute_class_balance, stratified_three_way_split


def test_split_utils():
    X = np.arange(120).reshape(60, 2)
    y = np.array([0] * 20 + [1] * 20 + [2] * 20)
    X_tr, X_v, X_te, y_tr, y_v, y_te = stratified_three_way_split(X, y)
    assert len(X_tr) + len(X_v) + len(X_te) == 60
    assert compute_class_balance(y_te) == {0: 3, 1: 3, 2: 3}
    with pytest.raises(ValueError):
        stratified_three_way_split(X, y, val_ratio=0.5, test_ratio=0.5)
