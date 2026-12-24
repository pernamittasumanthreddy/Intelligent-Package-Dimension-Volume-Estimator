"""Thresholding helper utilities for package foreground segmentation."""

from __future__ import annotations

import cv2
import numpy as np


def compute_threshold_mask(image: np.ndarray, method: str = "otsu", invert: bool = False) -> np.ndarray:
    """Generate a binary uint8 mask (0 or 255) using Otsu, triangle, or adaptive thresholding."""
    if image is None or image.size == 0:
        raise ValueError("Input image is empty.")
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY) if image.ndim == 3 else image
    thresh_type = cv2.THRESH_BINARY_INV if invert else cv2.THRESH_BINARY
    key = method.strip().lower()
    if key == "otsu":
        _, mask = cv2.threshold(gray, 0, 255, thresh_type + cv2.THRESH_OTSU)
        return mask
    if key == "triangle":
        _, mask = cv2.threshold(gray, 0, 255, thresh_type + cv2.THRESH_TRIANGLE)
        return mask
    if key == "adaptive":
        return cv2.adaptiveThreshold(gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, thresh_type, 15, 3)
    raise ValueError(f"Unsupported thresholding method: {method!r}")
