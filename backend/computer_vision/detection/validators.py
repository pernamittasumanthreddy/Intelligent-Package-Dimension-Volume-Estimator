"""Contour geometry validators for filtering noise and cropped parcels."""
from typing import Tuple
import cv2
import numpy as np


def compute_solidity(contour: np.ndarray) -> float:
    area = float(cv2.contourArea(contour))
    hull = cv2.convexHull(contour)
    hull_area = float(cv2.contourArea(hull))
    return round(area / hull_area, 4) if hull_area > 0 else 0.0


def touches_image_border(bbox: Tuple[int, int, int, int], img_shape: Tuple[int, int], margin: int = 2) -> bool:
    """Return True if bounding box touches any edge of the image frame."""
    x, y, w, h = bbox
    img_h, img_w = img_shape[:2]
    return x <= margin or y <= margin or (x + w) >= (img_w - margin) or (y + h) >= (img_h - margin)


def is_valid_package_contour(
    contour: np.ndarray,
    img_shape: Tuple[int, int],
    min_area_ratio: float = 0.02,
    max_area_ratio: float = 0.92,
    min_solidity: float = 0.55,
) -> bool:
    img_area = float(img_shape[0] * img_shape[1])
    if img_area <= 0:
        return False
    area_ratio = float(cv2.contourArea(contour)) / img_area
    if not (min_area_ratio <= area_ratio <= max_area_ratio):
        return False
    return compute_solidity(contour) >= min_solidity
