"""Geometric contour descriptor helpers (circularity, extent, aspect ratio)."""
import math
import cv2
import numpy as np


def compute_circularity(contour: np.ndarray) -> float:
    area = float(cv2.contourArea(contour))
    perim = float(cv2.arcLength(contour, True))
    if perim <= 0:
        return 0.0
    return round(min(1.0, (4.0 * math.pi * area) / (perim * perim)), 4)


def compute_extent(contour: np.ndarray) -> float:
    area = float(cv2.contourArea(contour))
    _, _, w, h = cv2.boundingRect(contour)
    rect_area = float(w * h)
    return round(area / rect_area, 4) if rect_area > 0 else 0.0


def compute_aspect_ratio(width: float, height: float) -> float:
    if width <= 0 or height <= 0:
        raise ValueError('Width and height must be positive.')
    return round(max(width, height) / min(width, height), 4)
