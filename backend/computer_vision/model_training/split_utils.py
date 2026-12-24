"""Reproducible dataset split and class distribution utilities."""
from collections import Counter
from typing import Dict, Tuple
import numpy as np
from sklearn.model_selection import train_test_split


def compute_class_balance(labels) -> Dict[int, int]:
    counts = Counter(int(v) for v in labels)
    return dict(sorted(counts.items()))


def stratified_three_way_split(
    X: np.ndarray,
    y: np.ndarray,
    val_ratio: float = 0.15,
    test_ratio: float = 0.15,
    seed: int = 42,
) -> Tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    if not (0.05 <= val_ratio <= 0.4 and 0.05 <= test_ratio <= 0.4 and val_ratio + test_ratio < 0.7):
        raise ValueError('Invalid validation/test ratios.')
    X_tmp, X_test, y_tmp, y_test = train_test_split(X, y, test_size=test_ratio, random_state=seed, stratify=y)
    rel_val = val_ratio / (1.0 - test_ratio)
    X_train, X_val, y_train, y_val = train_test_split(X_tmp, y_tmp, test_size=rel_val, random_state=seed, stratify=y_tmp)
    return X_train, X_val, X_test, y_train, y_val, y_test
