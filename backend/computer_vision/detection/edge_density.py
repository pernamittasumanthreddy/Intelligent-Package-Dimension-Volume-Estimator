"""Edge density scoring for detected package regions of interest."""

from __future__ import annotations

import cv2
import numpy as np


def compute_edge_density(
    image: np.ndarray,
    low_threshold: int = 60,
    high_threshold: int = 180,
) -> float:
    """Return fraction [0.0, 1.0] of Canny edge pixels inside an image or ROI."""
    if image is None or image.size == 0:
        raise ValueError("Input image is empty.")
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY) if image.ndim == 3 else image
    edges = cv2.Canny(gray, low_threshold, high_threshold)
    return round(float(np.count_nonzero(edges)) / float(edges.size), 5)
