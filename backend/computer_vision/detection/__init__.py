"""Package boundary, contour, shape, and orientation detection."""
from dataclasses import dataclass
from typing import Optional, List, Tuple
import cv2
import numpy as np


@dataclass
class DetectedObject:
    contour: np.ndarray
    approx_polygon: np.ndarray
    min_area_rect: Tuple[Tuple[float, float], Tuple[float, float], float]
    box_points: np.ndarray
    bbox: Tuple[int, int, int, int]
    area_px: float
    area_ratio: float
    major_px: float
    minor_px: float
    aspect_ratio: float
    orientation_deg: float
    rectangularity: float
    detected_shape: str
    detection_confidence: float


def order_quad_points(pts: np.ndarray) -> np.ndarray:
    """Order 4 points as top-left, top-right, bottom-right, bottom-left."""
    pts = pts.reshape(4, 2).astype(np.float32)
    rect = np.zeros((4, 2), dtype=np.float32)
    s = pts.sum(axis=1)
    rect[0] = pts[np.argmin(s)]
    rect[2] = pts[np.argmax(s)]
    diff = np.diff(pts, axis=1)
    rect[1] = pts[np.argmin(diff)]
    rect[3] = pts[np.argmax(diff)]
    return rect


def classify_contour_shape(contour: np.ndarray, approx: np.ndarray, rectangularity: float, aspect_ratio: float) -> str:
    area = cv2.contourArea(contour)
    perim = cv2.arcLength(contour, True)
    circularity = (4.0 * np.pi * area / (perim * perim)) if perim > 0 else 0.0
    vertices = len(approx)

    if vertices == 4 and rectangularity >= 0.78:
        if 0.88 <= aspect_ratio <= 1.12:
            return 'Square Box'
        return 'Rectangular Box'
    if vertices in (5, 6) and rectangularity >= 0.62:
        # Classic isometric/three-quarter projection silhouette of a cuboid is a hexagon!
        return 'Cuboid (Hexagonal Projection)'
    if circularity >= 0.78 and aspect_ratio <= 1.25:
        return 'Cylindrical / Round'
    if aspect_ratio >= 2.6 and rectangularity >= 0.65:
        return 'Elongated / Tube'
    if rectangularity >= 0.7:
        return 'Rectangular Parcel'
    return 'Irregular Parcel'


def _score_package_candidate(cnt: np.ndarray, img_area: float, img_shape: Tuple[int, int]) -> Optional[DetectedObject]:
    area = float(cv2.contourArea(cnt))
    area_ratio = area / img_area
    if area_ratio < 0.025 or area_ratio > 0.90:
        return None

    h, w = img_shape
    x, y, bw, bh = cv2.boundingRect(cnt)
    rect = cv2.minAreaRect(cnt)
    (cx, cy), (rw, rh), angle = rect
    rect_area = max(rw * rh, 1.0)
    rectangularity = float(min(1.0, area / rect_area))

    major_px = float(max(rw, rh))
    minor_px = float(max(1.0, min(rw, rh)))
    aspect_ratio = major_px / minor_px

    # Filter out ultra-thin artifacts
    if aspect_ratio > 8.5:
        return None

    # Normalize orientation to [-90, 90)
    if rw < rh:
        orientation_deg = float(angle + 90.0)
    else:
        orientation_deg = float(angle)
    if orientation_deg > 90.0:
        orientation_deg -= 180.0

    # Polygon approximation
    peri = cv2.arcLength(cnt, True)
    approx = cv2.approxPolyDP(cnt, 0.022 * peri, True)
    box_points = cv2.boxPoints(rect).astype(np.float32)

    # Centrality preference (packages are usually near center)
    dist_center = np.hypot((cx - w * 0.5) / w, (cy - h * 0.5) / h)
    centrality = max(0.0, 1.0 - dist_center * 1.4)

    # Touching border penalty
    border_touches = sum([x <= 2, y <= 2, x + bw >= w - 2, y + bh >= h - 2])
    border_penalty = 0.08 * border_touches

    hull = cv2.convexHull(cnt)
    hull_area = max(cv2.contourArea(hull), 1.0)
    solidity = min(1.0, area / hull_area)

    confidence = float(np.clip(
        0.38 * min(1.0, area_ratio / 0.25)
        + 0.28 * rectangularity
        + 0.22 * solidity
        + 0.12 * centrality
        - border_penalty,
        0.0,
        0.99,
    ))

    shape = classify_contour_shape(cnt, approx, rectangularity, aspect_ratio)

    return DetectedObject(
        contour=cnt,
        approx_polygon=approx,
        min_area_rect=rect,
        box_points=box_points,
        bbox=(int(x), int(y), int(bw), int(bh)),
        area_px=round(area, 1),
        area_ratio=round(area_ratio, 4),
        major_px=round(major_px, 2),
        minor_px=round(minor_px, 2),
        aspect_ratio=round(aspect_ratio, 3),
        orientation_deg=round(orientation_deg, 2),
        rectangularity=round(rectangularity, 3),
        detected_shape=shape,
        detection_confidence=round(confidence, 3),
    )


def detect_package_candidates(
    mask: np.ndarray,
    edge_mask: np.ndarray,
    excluded_boxes: Optional[List[Tuple[int, int, int, int]]] = None,
) -> List[DetectedObject]:
    """Detect and rank package contour candidates from segmentation mask and edges."""
    h, w = mask.shape[:2]
    img_area = float(h * w)
    work_mask = mask.copy()

    # Mask out already-detected reference card so it isn't picked as the package
    if excluded_boxes:
        for (ex, ey, ew, eh) in excluded_boxes:
            pad = 6
            cv2.rectangle(
                work_mask,
                (max(0, ex - pad), max(0, ey - pad)),
                (min(w, ex + ew + pad), min(h, ey + eh + pad)),
                0,
                thickness=-1,
            )

    contours, _ = cv2.findContours(work_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    candidates: List[DetectedObject] = []
    for cnt in contours:
        obj = _score_package_candidate(cnt, img_area, (h, w))
        if obj is not None:
            candidates.append(obj)

    # Secondary pass using closed edges if mask produced no strong candidate
    if not candidates:
        kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (9, 9))
        closed = cv2.morphologyEx(edge_mask, cv2.MORPH_CLOSE, kernel, iterations=2)
        e_contours, _ = cv2.findContours(closed, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        for cnt in e_contours:
            obj = _score_package_candidate(cnt, img_area, (h, w))
            if obj is not None:
                candidates.append(obj)

    candidates.sort(key=lambda c: (c.area_ratio * 0.55 + c.detection_confidence * 0.45), reverse=True)
    return candidates
