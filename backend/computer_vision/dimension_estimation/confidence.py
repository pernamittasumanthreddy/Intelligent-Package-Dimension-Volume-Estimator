"""Structured multi-factor measurement confidence breakdown calculator."""
from typing import Dict


def compute_confidence_breakdown(
    quality_score: float,
    detection_score: float,
    calibration_score: float,
    height_source: str,
) -> Dict[str, object]:
    q = max(0.0, min(1.0, float(quality_score)))
    d = max(0.0, min(1.0, float(detection_score)))
    c = max(0.0, min(1.0, float(calibration_score)))

    height_bonus = 0.08 if height_source in ('user_provided', 'multi_view_measured') else -0.05
    overall = max(0.0, min(0.98, 0.30 * q + 0.30 * d + 0.32 * c + height_bonus))
    tier = 'High' if overall >= 0.80 else 'Moderate' if overall >= 0.60 else 'Low'
    return {
        'overall': round(overall, 3),
        'tier': tier,
        'components': {
            'quality': round(q, 3),
            'detection': round(d, 3),
            'calibration': round(c, 3),
            'height_adjustment': height_bonus,
        },
    }
