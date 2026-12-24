"""Image histogram dynamic-range and exposure spread analyzer."""
from typing import Dict
import cv2
import numpy as np


def analyze_exposure_histogram(image_bgr: np.ndarray) -> Dict[str, object]:
    gray = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2GRAY) if image_bgr.ndim == 3 else image_bgr
    p5, p50, p95 = [float(v) for v in np.percentile(gray, [5, 50, 95])]
    dynamic_range = p95 - p5
    dark_clip = float(np.mean(gray <= 5))
    bright_clip = float(np.mean(gray >= 250))
    return {
        'p5': round(p5, 2),
        'median': round(p50, 2),
        'p95': round(p95, 2),
        'dynamic_range': round(dynamic_range, 2),
        'dark_clip_ratio': round(dark_clip, 4),
        'bright_clip_ratio': round(bright_clip, 4),
        'is_low_dynamic_range': dynamic_range < 45.0,
    }
