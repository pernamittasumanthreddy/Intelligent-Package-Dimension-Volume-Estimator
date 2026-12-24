"""Sanity validators for pixel-to-centimetre calibration ratios."""
from typing import Dict, List


MIN_SANE_PX_PER_CM = 2.0
MAX_SANE_PX_PER_CM = 400.0


def validate_px_per_cm(px_per_cm: float | None) -> Dict[str, object]:
    """Validate whether a computed px/cm calibration scale is physically plausible."""
    warnings: List[str] = []
    if px_per_cm is None or px_per_cm <= 0:
        return {'valid': False, 'warnings': ['Calibration scale must be a positive number.']}
    if px_per_cm < MIN_SANE_PX_PER_CM:
        warnings.append(f'Scale ({px_per_cm:.2f} px/cm) is very low; move camera closer to the parcel.')
    if px_per_cm > MAX_SANE_PX_PER_CM:
        warnings.append(f'Scale ({px_per_cm:.2f} px/cm) is unusually high; verify entered reference dimension.')
    return {'valid': True, 'warnings': warnings}
