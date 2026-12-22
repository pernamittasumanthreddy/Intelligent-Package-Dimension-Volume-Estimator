"""Perspective-aware geometric dimension estimation with multi-view height fusion."""
from dataclasses import dataclass, asdict
from typing import Optional, Dict, Any, Tuple
import cv2
import numpy as np

from ..detection import DetectedObject, order_quad_points
from ..calibration import CalibrationResult, to_cm


@dataclass
class DimensionEstimate:
    length_cm: float
    width_cm: float
    height_cm: float
    height_source: str  # 'user_provided' | 'multi_view_measured' | 'oblique_geometric_estimate' | 'standard_ratio_estimate'
    perspective_corrected: bool
    uncertainty_pct: float
    dimension_notes: str

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


def apply_perspective_correction(image_bgr: np.ndarray, quad_points: np.ndarray) -> Tuple[np.ndarray, float, float]:
    """Warp a detected quadrilateral face to a fronto-parallel top-down view."""
    ordered = order_quad_points(quad_points)
    tl, tr, br, bl = ordered
    width_top = float(np.linalg.norm(tr - tl))
    width_bot = float(np.linalg.norm(br - bl))
    height_right = float(np.linalg.norm(br - tr))
    height_left = float(np.linalg.norm(bl - tl))

    max_w = max(int(round(max(width_top, width_bot))), 10)
    max_h = max(int(round(max(height_right, height_left))), 10)

    dst = np.array([[0, 0], [max_w - 1, 0], [max_w - 1, max_h - 1], [0, max_h - 1]], dtype=np.float32)
    matrix = cv2.getPerspectiveTransform(ordered, dst)
    warped = cv2.warpPerspective(image_bgr, matrix, (max_w, max_h))
    return warped, float(max(max_w, max_h)), float(min(max_w, max_h))


def _estimate_oblique_height_ratio(candidate: DetectedObject, image_shape: Tuple[int, int]) -> Tuple[float, str]:
    """
    Estimate relative height/width ratio from 3D oblique silhouette geometry.
    A 3/4 view cuboid projects to a 5/6-vertex hexagon; its excess vertical bbox fraction
    over a flat rectangle correlates with box height.
    """
    vertices = len(candidate.approx_polygon)
    # Bounding box vs minAreaRect ratio indicates 3D face perspective thickness
    if candidate.detected_shape == 'Cuboid (Hexagonal Projection)' or vertices in (5, 6):
        ratio = float(np.clip(0.46 + (1.0 - candidate.rectangularity) * 0.85, 0.42, 0.82))
        return ratio, 'oblique_geometric_estimate'
    if candidate.detected_shape == 'Cylindrical / Round':
        return 1.0, 'oblique_geometric_estimate'
    return 0.55, 'standard_ratio_estimate'


def estimate_dimensions(
    image_bgr: np.ndarray,
    primary_obj: DetectedObject,
    calibration: CalibrationResult,
    side_view_obj: Optional[DetectedObject] = None,
    known_height_value: Optional[float] = None,
    known_height_unit: str = 'cm',
) -> DimensionEstimate:
    """Compute real-world L × W × H in centimetres using calibration and optional multi-view cues."""
    if not calibration.is_calibrated or not calibration.px_per_cm or calibration.px_per_cm <= 0:
        raise ValueError('Cannot estimate real-world dimensions without valid calibration.')

    px_per_cm = calibration.px_per_cm
    perspective_corrected = False
    major_px = primary_obj.major_px
    minor_px = primary_obj.minor_px

    # Apply perspective correction when primary contour is a crisp 4-corner planar box
    if len(primary_obj.approx_polygon) == 4 and primary_obj.rectangularity >= 0.80:
        try:
            _, w_major, w_minor = apply_perspective_correction(image_bgr, primary_obj.approx_polygon)
            if w_major > 40 and w_minor > 40:
                # Blend warped lengths slightly with minAreaRect to avoid jitter
                major_px = 0.6 * w_major + 0.4 * primary_obj.major_px
                minor_px = 0.6 * w_minor + 0.4 * primary_obj.minor_px
                perspective_corrected = True
        except cv2.error:
            pass

    length_cm = max(0.5, major_px / px_per_cm)
    width_cm = max(0.5, minor_px / px_per_cm)

    # Ensure length >= width
    if width_cm > length_cm:
        length_cm, width_cm = width_cm, length_cm

    # For 3/4 oblique cuboid projections, the contour minor axis bundles width + foreshortened height.
    # Gently decompose visible vertical extent when single-view is hexagonal.
    if primary_obj.detected_shape == 'Cuboid (Hexagonal Projection)' and not side_view_obj:
        # Approximate ground-plane footprint width (~76% of projected minor axis)
        est_ratio, _ = _estimate_oblique_height_ratio(primary_obj, image_bgr.shape[:2])
        footprint_width = width_cm * 0.78
        oblique_height = width_cm * est_ratio * 0.82
        width_cm = max(1.0, footprint_width)
        est_height_cm = max(1.0, oblique_height)
        height_source = 'oblique_geometric_estimate'
    else:
        est_ratio, height_source = _estimate_oblique_height_ratio(primary_obj, image_bgr.shape[:2])
        est_height_cm = max(1.0, width_cm * est_ratio)

    # Override height with stronger evidence when available
    if known_height_value is not None and known_height_value > 0:
        height_cm = to_cm(known_height_value, known_height_unit)
        height_source = 'user_provided'
        uncertainty_pct = 5.5 if calibration.method == 'reference_card_auto' else 6.5
        notes = (
            f'Length & width calibrated via {calibration.reference_label}. '
            f'Height provided directly ({height_cm:.1f} cm).'
        )
    elif side_view_obj is not None:
        # Multi-view height estimation: relate side-view aspect ratio (H/L) to calibrated primary length
        side_ratio = side_view_obj.minor_px / max(side_view_obj.major_px, 1.0)
        height_cm = float(np.clip(length_cm * side_ratio, 1.5, length_cm * 1.6))
        height_source = 'multi_view_measured'
        uncertainty_pct = 7.5
        notes = (
            f'Length & width calibrated via {calibration.reference_label}; '
            f'height fused from secondary side-view contour ratio ({side_ratio:.2f}).'
        )
    else:
        height_cm = est_height_cm
        uncertainty_pct = 14.5 if height_source == 'oblique_geometric_estimate' else 19.0
        notes = (
            f'Single-view estimate calibrated via {calibration.reference_label}. '
            'Height is geometrically estimated — add a side-view image or known height for tighter accuracy.'
        )

    return DimensionEstimate(
        length_cm=round(float(length_cm), 2),
        width_cm=round(float(width_cm), 2),
        height_cm=round(float(height_cm), 2),
        height_source=height_source,
        perspective_corrected=perspective_corrected,
        uncertainty_pct=round(float(uncertainty_pct), 1),
        dimension_notes=notes,
    )
