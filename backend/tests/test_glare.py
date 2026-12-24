import numpy as np
from computer_vision.preprocessing.glare import detect_specular_glare


def test_detect_glare_identifies_hotspot():
    clean = np.full((100, 100, 3), 120, dtype=np.uint8)
    assert not detect_specular_glare(clean).has_severe_glare
    bright = clean.copy()
    bright[10:60, 10:60] = 255
    rep = detect_specular_glare(bright)
    assert rep.has_severe_glare
    assert rep.hotspot_ratio > 0.2
