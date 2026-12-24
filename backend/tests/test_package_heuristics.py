from computer_vision.classification.package_heuristics import detect_handling_flags


def test_handling_flags():
    flags = detect_handling_flags(130, 60, 40, 30)
    assert 'length_exceeds_120cm' in flags
    assert 'girth_exceeds_300cm' in flags
    assert 'heavy_volumetric_handling' in flags
    flat = detect_handling_flags(50, 30, 2, 0.6)
    assert 'flat_oversize_mail' in flat
