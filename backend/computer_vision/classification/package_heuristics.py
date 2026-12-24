"""Carrier surcharge warning flags derived strictly from parcel geometry."""
from typing import List


def detect_handling_flags(length_cm: float, width_cm: float, height_cm: float, dim_weight_kg: float) -> List[str]:
    dims = sorted([length_cm, width_cm, height_cm], reverse=True)
    longest = dims[0]
    lpg = dims[0] + 2.0 * (dims[1] + dims[2])
    flags: List[str] = []
    if longest > 120.0:
        flags.append('length_exceeds_120cm')
    if lpg > 300.0:
        flags.append('girth_exceeds_300cm')
    if dim_weight_kg > 25.0:
        flags.append('heavy_volumetric_handling')
    if dims[2] < 3.0 and longest > 40.0:
        flags.append('flat_oversize_mail')
    return flags
