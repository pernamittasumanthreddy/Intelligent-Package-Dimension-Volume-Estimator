"""Specular glare and overexposed hotspot detection for package photos."""
from dataclasses import dataclass
import cv2
import numpy as np


@dataclass
class GlareReport:
    hotspot_ratio: float
    has_severe_glare: bool
    glare_mask: np.ndarray


def detect_specular_glare(
    image_bgr: np.ndarray,
    intensity_threshold: int = 248,
    saturation_max: int = 32,
    severe_ratio: float = 0.06,
) -> GlareReport:
    """Detect bright, low-saturation glare zones caused by flash or overhead lamps."""
    hsv = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2HSV)
    mask = ((hsv[:, :, 2] >= intensity_threshold) & (hsv[:, :, 1] <= saturation_max)).astype(np.uint8) * 255
    mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    ratio = float(np.count_nonzero(mask)) / max(1.0, float(mask.size))
    return GlareReport(
        hotspot_ratio=round(ratio, 4),
        has_severe_glare=ratio >= severe_ratio,
        glare_mask=mask,
    )
