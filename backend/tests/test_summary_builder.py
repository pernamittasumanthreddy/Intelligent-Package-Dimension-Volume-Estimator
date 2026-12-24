from measurements.summary_builder import build_measurement_headline


def test_build_measurement_headline():
    assert build_measurement_headline(30, 20.5, 10, "Medium") == "30.0 x 20.5 x 10.0 cm (Medium)"
    assert build_measurement_headline(10, 10, 10) == "10.0 x 10.0 x 10.0 cm"
    assert build_measurement_headline(10, None, 10) == "Pending calibration"
