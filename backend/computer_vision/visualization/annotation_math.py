"""Pure geometry helpers for positioning CV overlay labels and dimension ticks."""

from __future__ import annotations

Point = tuple[int, int]


def segment_midpoint(p1: Point, p2: Point) -> Point:
    """Return integer midpoint between two pixel coordinates."""
    return (int(round((p1[0] + p2[0]) / 2.0)), int(round((p1[1] + p2[1]) / 2.0)))


def clamp_label_origin(origin: Point, text_width: int, text_height: int, frame_w: int, frame_h: int) -> Point:
    """Clamp OpenCV text baseline origin so rendered text stays inside image bounds."""
    x = max(2, min(max(2, frame_w - text_width - 2), int(origin[0])))
    y = max(text_height + 2, min(max(text_height + 2, frame_h - 4), int(origin[1])))
    return x, y
