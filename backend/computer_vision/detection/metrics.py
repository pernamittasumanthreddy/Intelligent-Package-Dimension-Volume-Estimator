"""Overlap and bounding-box geometry metrics for package detection evaluation."""
from typing import Tuple


BBox = Tuple[int, int, int, int]  # (x, y, w, h)


def compute_bbox_iou(box_a: BBox, box_b: BBox) -> float:
    """Compute Intersection-over-Union (IoU) between two (x, y, w, h) boxes."""
    ax1, ay1, aw, ah = box_a
    bx1, by1, bw, bh = box_b
    ax2, ay2 = ax1 + max(0, aw), ay1 + max(0, ah)
    bx2, by2 = bx1 + max(0, bw), by1 + max(0, bh)

    ix1, iy1 = max(ax1, bx1), max(ay1, by1)
    ix2, iy2 = min(ax2, bx2), min(ay2, by2)
    inter = max(0, ix2 - ix1) * max(0, iy2 - iy1)
    if inter == 0:
        return 0.0
    union = max(0, aw) * max(0, ah) + max(0, bw) * max(0, bh) - inter
    return round(inter / float(union), 4) if union > 0 else 0.0


def compute_bbox_center_distance(box_a: BBox, box_b: BBox) -> float:
    """Compute Euclidean center distance between two bounding boxes."""
    acx, acy = box_a[0] + box_a[2] / 2.0, box_a[1] + box_a[3] / 2.0
    bcx, bcy = box_b[0] + box_b[2] / 2.0, box_b[1] + box_b[3] / 2.0
    return round(((acx - bcx) ** 2 + (acy - bcy) ** 2) ** 0.5, 2)
