"""Contour orientation normalization and human-readable alignment labels."""


def normalize_orientation_deg(raw_angle: float, rect_w: float, rect_h: float) -> float:
    angle = float(raw_angle) + (90.0 if rect_w < rect_h else 0.0)
    while angle > 90.0:
        angle -= 180.0
    while angle <= -90.0:
        angle += 180.0
    return round(angle, 2)


def classify_alignment(angle_deg: float, tolerance_deg: float = 8.0) -> str:
    abs_a = abs(float(angle_deg))
    if abs_a <= tolerance_deg:
        return 'aligned_horizontal'
    if abs(abs_a - 90.0) <= tolerance_deg:
        return 'aligned_vertical'
    return 'rotated_oblique'
