"""Gamma correction utility for low-light package images."""

from __future__ import annotations

import cv2
import numpy as np


def apply_gamma(image: np.ndarray, gamma: float = 1.0) -> np.ndarray:
    """Apply lookup-table gamma correction to a uint8 image."""
    if image is None or image.size == 0:
        raise ValueError("Input image is empty.")
    if gamma <= 0:
        raise ValueError("gamma must be positive.")
    inv_gamma = 1.0 / float(gamma)
    lut = np.array([((i / 255.0) ** inv_gamma) * 255.0 for i in range(256)], dtype=np.uint8)
    return cv2.LUT(image, lut)
