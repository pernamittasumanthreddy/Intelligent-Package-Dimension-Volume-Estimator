"""Annotated computer vision output rendering for PackVision AI."""
from typing import Optional
import cv2
import numpy as np

from ..detection import DetectedObject
from ..calibration import CalibrationResult
from ..dimension_estimation import DimensionEstimate


# Industrial PackVision palette in BGR
CHARCOAL = (29, 26, 23)
IVORY = (234, 242, 245)
ORANGE = (56, 119, 244)
GREEN = (91, 125, 46)
WHITE = (255, 255, 255)


def _draw_label(img: np.ndarray, text: str, org: tuple[int, int], bg_color=CHARCOAL, fg_color=IVORY, scale=0.52) -> None:
    font = cv2.FONT_HERSHEY_SIMPLEX
    thickness = 1
    (tw, th), baseline = cv2.getTextSize(text, font, scale, thickness)
    x, y = org
    pad_x, pad_y = 8, 5
    box_w = tw + pad_x * 2
    box_h = th + pad_y * 2 + baseline
    img_h, img_w = img.shape[:2]
    x1 = int(np.clip(x, 4, max(4, img_w - box_w - 4)))
    y1 = int(np.clip(y - th - pad_y * 2, 4, max(4, img_h - box_h - 4)))
    x2 = min(img_w - 1, x1 + box_w)
    y2 = min(img_h - 1, y1 + box_h)
    cv2.rectangle(img, (x1, y1), (x2, y2), bg_color, thickness=-1)
    cv2.rectangle(img, (x1, y1), (x2, y2), ORANGE, thickness=1)
    cv2.putText(img, text, (x1 + pad_x, y2 - pad_y - baseline // 2), font, scale, fg_color, thickness, cv2.LINE_AA)


def render_annotated_image(
    image_bgr: np.ndarray,
    candidate: Optional[DetectedObject],
    calibration: CalibrationResult,
    dimensions: Optional[DimensionEstimate] = None,
    edge_mask: Optional[np.ndarray] = None,
    output_path: Optional[str] = None,
) -> np.ndarray:
    """Render an industrial-styled CV annotation overlay showing package contours, reference card, and dimensions."""
    canvas = image_bgr.copy()
    h, w = canvas.shape[:2]

    # Subtle cyan/ivory edge tint for technical computer-vision feel
    if edge_mask is not None:
        overlay = canvas.copy()
        edge_dilated = cv2.dilate(edge_mask, np.ones((2, 2), np.uint8), iterations=1)
        overlay[edge_dilated > 0] = (210, 215, 220)
        canvas = cv2.addWeighted(overlay, 0.14, canvas, 0.86, 0)

    # Draw detected reference calibration card
    if calibration.reference_box_points:
        pts = np.array(calibration.reference_box_points, dtype=np.int32).reshape(-1, 1, 2)
        cv2.polylines(canvas, [pts], True, GREEN, 2, cv2.LINE_AA)
        rx, ry, rw, rh = calibration.reference_bbox or (pts[0][0][0], pts[0][0][1], 0, 0)
        _draw_label(canvas, 'REF CARD', (rx, max(28, ry - 6)), bg_color=GREEN, fg_color=WHITE, scale=0.45)

    # Draw detected package contour & bounding box
    if candidate is not None:
        # Translucent highlight on package contour
        mask_overlay = canvas.copy()
        cv2.drawContours(mask_overlay, [candidate.contour], -1, ORANGE, thickness=cv2.FILLED)
        canvas = cv2.addWeighted(mask_overlay, 0.10, canvas, 0.90, 0)

        # Crisp contour outline
        cv2.drawContours(canvas, [candidate.contour], -1, ORANGE, 2, cv2.LINE_AA)

        # Oriented bounding box corners
        box_pts = candidate.box_points.astype(np.int32)
        cv2.polylines(canvas, [box_pts.reshape(-1, 1, 2)], True, IVORY, 1, cv2.LINE_AA)
        for pt in box_pts:
            cv2.circle(canvas, tuple(pt), 5, ORANGE, -1, cv2.LINE_AA)
            cv2.circle(canvas, tuple(pt), 6, WHITE, 1, cv2.LINE_AA)

        # Dimension measurement arrows along major & minor axes of minAreaRect
        p0, p1, p2, p3 = box_pts
        edge_a = np.linalg.norm(p1 - p0)
        edge_b = np.linalg.norm(p2 - p1)
        if edge_a >= edge_b:
            l_start, l_end = p0, p1
            w_start, w_end = p1, p2
        else:
            l_start, l_end = p1, p2
            w_start, w_end = p0, p1

        cv2.arrowedLine(canvas, tuple(l_start), tuple(l_end), ORANGE, 2, cv2.LINE_AA, tipLength=0.05)
        cv2.arrowedLine(canvas, tuple(l_end), tuple(l_start), ORANGE, 2, cv2.LINE_AA, tipLength=0.05)
        cv2.arrowedLine(canvas, tuple(w_start), tuple(w_end), IVORY, 2, cv2.LINE_AA, tipLength=0.06)
        cv2.arrowedLine(canvas, tuple(w_end), tuple(w_start), IVORY, 2, cv2.LINE_AA, tipLength=0.06)

        l_mid = ((l_start + l_end) // 2).astype(int)
        w_mid = ((w_start + w_end) // 2).astype(int)

        if dimensions is not None:
            _draw_label(canvas, f'L: {dimensions.length_cm:.1f} cm', (int(l_mid[0]) - 36, int(l_mid[1]) - 8), bg_color=CHARCOAL, fg_color=ORANGE, scale=0.52)
            _draw_label(canvas, f'W: {dimensions.width_cm:.1f} cm', (int(w_mid[0]) - 36, int(w_mid[1]) + 22), bg_color=CHARCOAL, fg_color=IVORY, scale=0.52)
            _draw_label(
                canvas,
                f'EST: {dimensions.length_cm:.1f} x {dimensions.width_cm:.1f} x {dimensions.height_cm:.1f} cm',
                (16, 36),
                bg_color=CHARCOAL,
                fg_color=IVORY,
                scale=0.58,
            )
        else:
            _draw_label(canvas, f'{candidate.major_px:.0f} px', (int(l_mid[0]) - 26, int(l_mid[1]) - 8), bg_color=CHARCOAL, fg_color=ORANGE, scale=0.48)
            _draw_label(canvas, f'{candidate.minor_px:.0f} px', (int(w_mid[0]) - 26, int(w_mid[1]) + 22), bg_color=CHARCOAL, fg_color=IVORY, scale=0.48)
            _draw_label(canvas, 'CALIBRATION REQUIRED', (16, 36), bg_color=ORANGE, fg_color=WHITE, scale=0.55)

    # Bottom technical status bar
    bar_text = f'PACKVISION CV  |  SCALE: {calibration.px_per_cm:.2f} px/cm' if calibration.px_per_cm else 'PACKVISION CV  |  UNCALIBRATED PREVIEW'
    _draw_label(canvas, bar_text, (16, h - 14), bg_color=CHARCOAL, fg_color=IVORY, scale=0.45)

    if output_path:
        ok, buf = cv2.imencode('.jpg', canvas, [int(cv2.IMWRITE_JPEG_QUALITY), 90])
        if ok:
            buf.tofile(output_path)
    return canvas
