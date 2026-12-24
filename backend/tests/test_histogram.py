import numpy as np
from computer_vision.preprocessing.histogram import analyze_exposure_histogram


def test_exposure_histogram():
    flat = np.full((80, 80, 3), 120, dtype=np.uint8)
    assert analyze_exposure_histogram(flat)['is_low_dynamic_range']
    wide = np.linspace(0, 255, 80 * 80, dtype=np.uint8).reshape(80, 80)
    res = analyze_exposure_histogram(wide)
    assert not res['is_low_dynamic_range'] and res['dynamic_range'] > 200
