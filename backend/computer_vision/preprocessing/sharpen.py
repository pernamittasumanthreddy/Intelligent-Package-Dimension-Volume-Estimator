"""Unsharp masking helper for enhancing soft parcel edges before Canny detection."""
import cv2
import numpy as np


def apply_unsharp_mask(image_bgr: np.ndarray, sigma: float = 1.2, strength: float = 1.35) -> np.ndarray:
    if strength < 0:
        raise ValueError('Strength must be non-negative.')
    blurred = cv2.GaussianBlur(image_bgr, (0, 0), sigmaX=sigma)
    sharpened = cv2.addWeighted(image_bgr, 1.0 + strength, blurred, -strength, 0)
    return sharpened
