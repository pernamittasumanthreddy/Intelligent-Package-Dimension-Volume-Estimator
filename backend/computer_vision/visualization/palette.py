"""Centralized PackVision industrial palette definitions in OpenCV BGR order."""
from typing import Tuple


BGR = Tuple[int, int, int]

CHARCOAL_BGR: BGR = (29, 26, 23)
IVORY_BGR: BGR = (234, 242, 245)
INDUSTRIAL_ORANGE_BGR: BGR = (56, 119, 244)
SUCCESS_GREEN_BGR: BGR = (91, 125, 46)
WARNING_AMBER_BGR: BGR = (36, 165, 245)
ERROR_RED_BGR: BGR = (68, 68, 220)
MUTED_GREY_BGR: BGR = (156, 151, 146)

STATUS_COLORS_BGR = {
    'completed': SUCCESS_GREEN_BGR,
    'needs_calibration': INDUSTRIAL_ORANGE_BGR,
    'unclear_image': WARNING_AMBER_BGR,
    'no_package_detected': WARNING_AMBER_BGR,
    'failed': ERROR_RED_BGR,
}


def get_status_color_bgr(status: str) -> BGR:
    return STATUS_COLORS_BGR.get((status or '').lower(), MUTED_GREY_BGR)
