"""Reference-object and manual-dimension pixel-to-centimetre calibration."""
from dataclasses import dataclass, asdict
from typing import Optional, Dict, Any, Tuple
import cv2
import numpy as np


# Standard ISO/IEC 7810 ID-1 card (credit/ID/PackVision calibration card)
STANDARD_CARD_WIDTH_CM = 8.56
STANDARD_CARD_HEIGHT_CM = 5.398
STANDARD_CARD_ASPECT = STANDARD_CARD_WIDTH_CM / STANDARD_CARD_HEIGHT_CM  # ~1.586

UNIT_TO_CM = {
    'cm': 1.0,
    'mm': 0.1,
    'in': 2.54,
    'inch': 2.54,
    'inches': 2.54,
    'm': 100.0,
}


def to_cm(value: float, unit: str = 'cm') -> float:
    unit_clean = (unit or 'cm').strip().lower()
    if unit_clean not in UNIT_TO_CM:
        raise ValueError(f'Unsupported measurement unit "{unit}". Choose from cm, mm, in, or m.')
    return float(value) * UNIT_TO_CM[unit_clean]


@dataclass
class CalibrationResult:
    is_calibrated: bool
    method: str  # 'reference_card_auto' | 'manual_reference_dimension' | 'uncalibrated'
    px_per_cm: Optional[float]
    reference_bbox: Optional[Tuple[int, int, int, int]]
    reference_box_points: Optional[list]
    reference_label: str
    calibration_confidence: float
    notes: str

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


def detect_reference_card(image_bgr: np.ndarray, expected_width_cm: float = STANDARD_CARD_WIDTH_CM, expected_height_cm: float = STANDARD_CARD_HEIGHT_CM) -> Optional[CalibrationResult]:
    """
    Detect a high-contrast rectangular calibration card (such as the dark charcoal +
    industrial orange PackVision card or a standard ID-1 card) lying flat near the package.
    """
    h, w = image_bgr.shape[:2]
    img_area = float(h * w)
    hsv = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2HSV)
    gray = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2GRAY)

    # Dynamic dark threshold relative to estimated surface luminance (handles softbox-lit charcoal cards)
    bg_luma = float(np.percentile(gray, 72))
    dark_upper = int(np.clip(bg_luma - 38.0, 95, 165))
    low_sat = hsv[:, :, 1] < 65
    dark_mask = ((gray < dark_upper) & low_sat).astype(np.uint8) * 255

    # High-saturation orange fiducial markers inside PackVision calibration card
    orange_mask = cv2.inRange(hsv, np.array([2, 85, 85]), np.array([28, 255, 255]))

    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (7, 7))
    # Bridge orange markers inside dark card body
    card_candidate_mask = cv2.bitwise_or(dark_mask, cv2.bitwise_and(orange_mask, cv2.dilate(dark_mask, np.ones((15, 15), np.uint8))))
    card_candidate_mask = cv2.morphologyEx(card_candidate_mask, cv2.MORPH_CLOSE, kernel, iterations=2)
    card_candidate_mask = cv2.morphologyEx(card_candidate_mask, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_RECT, (5, 5)), iterations=1)

    contours, _ = cv2.findContours(card_candidate_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    expected_aspect = expected_width_cm / max(expected_height_cm, 0.01)

    best_score = -1.0
    best_result: Optional[CalibrationResult] = None

    for cnt in contours:
        area = float(cv2.contourArea(cnt))
        area_ratio = area / img_area
        if area_ratio < 0.008 or area_ratio > 0.16:
            continue

        rect = cv2.minAreaRect(cnt)
        (cx, cy), (rw, rh), _ = rect
        rect_area = max(rw * rh, 1.0)
        rectangularity = area / rect_area
        if rectangularity < 0.72:
            continue

        major_px = max(rw, rh)
        minor_px = max(1.0, min(rw, rh))
        aspect = major_px / minor_px
        aspect_err = abs(aspect - expected_aspect) / expected_aspect
        if aspect_err > 0.60:
            continue

        # Check for orange calibration marker overlap (huge confidence boost)
        x, y, bw, bh = cv2.boundingRect(cnt)
        card_roi_orange = orange_mask[max(0, y):min(h, y + bh), max(0, x):min(w, x + bw)]
        orange_ratio = float(np.count_nonzero(card_roi_orange)) / max(1.0, float(bw * bh))

        # Prefer clean rectangular objects with ID-1 proportions & orange marker signature
        aspect_score = max(0.0, 1.0 - aspect_err / 0.60)
        score = 0.45 * rectangularity + 0.35 * aspect_score + (0.40 if orange_ratio > 0.008 else 0.0)
        if orange_ratio > 0.008 and score > best_score:
            best_score = score
            # Major axis is least affected by oblique camera tilt on a flat card
            px_per_cm_major = major_px / expected_width_cm
            px_per_cm_minor = minor_px / expected_height_cm
            px_per_cm = 0.72 * px_per_cm_major + 0.28 * max(px_per_cm_minor, px_per_cm_major * 0.80)
            box_pts = cv2.boxPoints(rect).astype(float).tolist()
            best_result = CalibrationResult(
                is_calibrated=True,
                method='reference_card_auto',
                px_per_cm=round(float(px_per_cm), 4),
                reference_bbox=(int(x), int(y), int(bw), int(bh)),
                reference_box_points=box_pts,
                reference_label=f'Calibration Card ({expected_width_cm:.2f} × {expected_height_cm:.2f} cm)',
                calibration_confidence=round(float(min(0.96, 0.70 + 0.24 * min(1.0, score))), 3),
                notes='Automatically detected dark calibration card with industrial orange fiducial markers.',
            )
        elif score > best_score and rectangularity > 0.86 and aspect_err < 0.25:
            best_score = score
            px_per_cm = 0.72 * (major_px / expected_width_cm) + 0.28 * (minor_px / expected_height_cm)
            box_pts = cv2.boxPoints(rect).astype(float).tolist()
            best_result = CalibrationResult(
                is_calibrated=True,
                method='reference_card_auto',
                px_per_cm=round(float(px_per_cm), 4),
                reference_bbox=(int(x), int(y), int(bw), int(bh)),
                reference_box_points=box_pts,
                reference_label=f'Reference Card ({expected_width_cm:.2f} × {expected_height_cm:.2f} cm)',
                calibration_confidence=round(float(min(0.84, 0.56 + 0.22 * aspect_score)), 3),
                notes='Detected rectangular reference card matching ID-1 proportions.',
            )

    return best_result


def calibrate_from_manual_dimension(
    package_major_px: float,
    package_minor_px: float,
    known_value: float,
    unit: str = 'cm',
    dimension_axis: str = 'length',
) -> CalibrationResult:
    """Calibrate pixel scale from a user-supplied known measurement (length, width, or reference)."""
    if known_value <= 0:
        raise ValueError('Known reference dimension must be greater than zero.')
    known_cm = to_cm(known_value, unit)
    axis = (dimension_axis or 'length').strip().lower()
    if axis in ('width', 'minor'):
        px_per_cm = package_minor_px / known_cm
        label = f'Known Width ({known_cm:.2f} cm)'
    else:
        px_per_cm = package_major_px / known_cm
        label = f'Known Length ({known_cm:.2f} cm)'

    return CalibrationResult(
        is_calibrated=True,
        method='manual_reference_dimension',
        px_per_cm=round(float(px_per_cm), 4),
        reference_bbox=None,
        reference_box_points=None,
        reference_label=label,
        calibration_confidence=0.88,
        notes=f'Calibrated using user-entered {label} (converted from {known_value} {unit}).',
    )
