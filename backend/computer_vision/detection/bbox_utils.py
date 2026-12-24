"""Bounding-box clamping, padding, and geometry helper utilities."""

from __future__ import annotations

BBox = tuple[int, int, int, int]  # (x, y, w, h)


def clamp_bbox(bbox: BBox, image_width: int, image_height: int) -> BBox:
    """Clamp an (x, y, w, h) bounding box to lie strictly within image bounds."""
    if image_width <= 0 or image_height <= 0:
        raise ValueError("Image dimensions must be positive.")
    x, y, w, h = bbox
    x1 = max(0, min(image_width, int(x)))
    y1 = max(0, min(image_height, int(y)))
    x2 = max(x1, min(image_width, int(x + w)))
    y2 = max(y1, min(image_height, int(y + h)))
    return x1, y1, x2 - x1, y2 - y1


def expand_bbox(bbox: BBox, pad_px: int, image_width: int, image_height: int) -> BBox:
    """Expand a bounding box by ``pad_px`` pixels on every side and clamp to frame."""
    x, y, w, h = bbox
    return clamp_bbox((x - pad_px, y - pad_px, w + 2 * pad_px, h + 2 * pad_px), image_width, image_height)


def bbox_area(bbox: BBox) -> int:
    """Return non-negative pixel area of an (x, y, w, h) bounding box."""
    return max(0, int(bbox[2])) * max(0, int(bbox[3]))
