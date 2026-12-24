"""Standard physical reference object presets for camera scale calibration."""
from typing import Dict, List


REFERENCE_OBJECT_PRESETS: List[Dict[str, object]] = [
    {'id': 'id1_card', 'label': 'ISO ID-1 / Credit Card', 'width_cm': 8.56, 'height_cm': 5.398},
    {'id': 'a4_sheet', 'label': 'A4 Paper Sheet', 'width_cm': 29.7, 'height_cm': 21.0},
    {'id': 'us_letter', 'label': 'US Letter Paper', 'width_cm': 27.94, 'height_cm': 21.59},
    {'id': 'a5_sheet', 'label': 'A5 Paper Sheet', 'width_cm': 21.0, 'height_cm': 14.8},
    {'id': 'business_card_us', 'label': 'US Business Card', 'width_cm': 8.89, 'height_cm': 5.08},
    {'id': 'euro_pallet', 'label': 'Euro Pallet Base', 'width_cm': 120.0, 'height_cm': 80.0},
]


def get_reference_preset(preset_id: str) -> Dict[str, object]:
    for item in REFERENCE_OBJECT_PRESETS:
        if item['id'] == preset_id:
            return dict(item)
    raise KeyError(f'Unknown reference preset "{preset_id}".')
