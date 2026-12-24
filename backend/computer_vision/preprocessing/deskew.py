"""Document/parcel image skew estimation and rotation correction."""
from typing import Tuple
import cv2
import numpy as np


def estimate_skew_angle(gray: np.ndarray) -> float:
    """Estimate dominant foreground tilt angle in degrees within [-45, 45]."""
    edges = cv2.Canny(gray, 50, 150)
    coords = np.column_stack(np.where(edges > 0))
    if len(coords) < 25:
        return 0.0
    angle = float(cv2.minAreaRect(coords[:, ::-1].astype(np.float32))[-1])
    if angle < -45.0:
        angle = 90.0 + angle
    elif angle > 45.0:
        angle = angle - 90.0
    return round(angle, 2)


def rotate_image_bound(image_bgr: np.ndarray, angle_deg: float) -> Tuple[np.ndarray, float]:
    """Rotate image around its center without cropping corners."""
    if abs(angle_deg) < 0.25:
        return image_bgr.copy(), 0.0
    h, w = image_bgr.shape[:2]
    center = (w / 2.0, h / 2.0)
    mat = cv2.getRotationMatrix2D(center, angle_deg, 1.0)
    cos_v = abs(mat[0, 0])
    sin_v = abs(mat[0, 1])
    new_w = int((h * sin_v) + (w * cos_v))
    new_h = int((h * cos_v) + (w * sin_v))
    mat[0, 2] += (new_w / 2.0) - center[0]
    mat[1, 2] += (new_h / 2.0) - center[1]
    rotated = cv2.warpAffine(image_bgr, mat, (new_w, new_h), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    return rotated, round(angle_deg, 2)
