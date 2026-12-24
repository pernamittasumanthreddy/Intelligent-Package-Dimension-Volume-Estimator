"""Optional subtle drafting grid overlay for annotated CV visualizations."""
import cv2
import numpy as np


def draw_measurement_grid(
    image_bgr: np.ndarray,
    spacing_px: int = 64,
    color_bgr=(220, 224, 228),
    alpha: float = 0.14,
) -> np.ndarray:
    if spacing_px < 8:
        raise ValueError('Grid spacing must be at least 8 pixels.')
    overlay = image_bgr.copy()
    h, w = overlay.shape[:2]
    for x in range(spacing_px, w, spacing_px):
        cv2.line(overlay, (x, 0), (x, h), color_bgr, 1)
    for y in range(spacing_px, h, spacing_px):
        cv2.line(overlay, (0, y), (w, y), color_bgr, 1)
    return cv2.addWeighted(overlay, alpha, image_bgr, 1.0 - alpha, 0)
