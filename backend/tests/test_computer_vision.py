"""Unit tests for the modular Computer Vision engine."""
import os
import tempfile
import cv2
import numpy as np
import pytest
from django.conf import settings

from computer_vision import AnalysisConfig, analyze_package_images
from computer_vision.calibration import to_cm
from computer_vision.classification import classify_shipping_category
from computer_vision.volume_calculation import calculate_volume


def _write_temp_img(array_bgr: np.ndarray) -> str:
    fd, path = tempfile.mkstemp(suffix='.jpg')
    os.close(fd)
    cv2.imwrite(path, array_bgr)
    return path


def test_unit_conversions():
    assert to_cm(10, 'cm') == pytest.approx(10.0)
    assert to_cm(250, 'mm') == pytest.approx(25.0)
    assert to_cm(10, 'in') == pytest.approx(25.4)
    assert to_cm(0.5, 'm') == pytest.approx(50.0)
    with pytest.raises(ValueError):
        to_cm(10, 'yards')


def test_volume_calculation_exact_and_weight_conditional():
    vol = calculate_volume(30.0, 20.0, 10.0)
    assert vol.volume_cm3 == pytest.approx(6000.0)
    assert vol.volume_litres == pytest.approx(6.0)
    assert vol.dim_weight_kg == pytest.approx(1.2)
    # Must NOT invent weight category without user input
    assert vol.weight_category is None

    vol_weighted = calculate_volume(30.0, 20.0, 10.0, user_weight_kg=3.5)
    assert vol_weighted.weight_category is not None
    assert 'Standard' in vol_weighted.weight_category

    vol_density = calculate_volume(30.0, 20.0, 10.0, content_density_key='electronics')
    assert vol_density.weight_category is not None


def test_shipping_classification_thresholds():
    assert classify_shipping_category(20, 15, 10, 3.0).category == 'Small'
    assert classify_shipping_category(35, 25, 18, 15.75).category == 'Medium'
    assert classify_shipping_category(60, 40, 30, 72.0).category == 'Large'
    assert classify_shipping_category(110, 60, 50, 330.0).category == 'Extra Large'


def test_rejects_too_small_and_dark_images():
    tiny = np.full((100, 100, 3), 180, dtype=np.uint8)
    tiny_path = _write_temp_img(tiny)
    try:
        out = analyze_package_images(tiny_path)
        assert out.status == 'unclear_image'
        assert out.dimensions is None
        assert out.confidence_score == 0.0
    finally:
        os.remove(tiny_path)

    dark = np.full((500, 600, 3), 10, dtype=np.uint8)
    dark_path = _write_temp_img(dark)
    try:
        out = analyze_package_images(dark_path)
        assert out.status == 'unclear_image'
    finally:
        os.remove(dark_path)


def test_uncalibrated_image_never_invents_cm():
    canvas = np.full((600, 800, 3), 232, dtype=np.uint8)
    cv2.rectangle(canvas, (220, 180), (580, 420), (105, 145, 190), thickness=-1)
    cv2.rectangle(canvas, (220, 180), (580, 420), (70, 95, 130), thickness=3)
    path = _write_temp_img(canvas)
    try:
        out = analyze_package_images(path)
        assert out.status == 'needs_calibration'
        assert out.dimensions is None
        assert out.volume is None
        assert len(out.guidance) >= 1
    finally:
        os.remove(path)


def test_manual_calibration_computes_consistent_volume():
    canvas = np.full((600, 800, 3), 232, dtype=np.uint8)
    # 400 x 200 px box => 2:1 aspect ratio
    cv2.rectangle(canvas, (200, 200), (600, 400), (105, 145, 190), thickness=-1)
    cv2.rectangle(canvas, (200, 200), (600, 400), (70, 95, 130), thickness=3)
    path = _write_temp_img(canvas)
    try:
        out = analyze_package_images(
            path,
            config=AnalysisConfig(
                reference_mode='manual',
                known_dimension_value=40.0,
                known_dimension_unit='cm',
                known_dimension_axis='length',
                known_height_value=10.0,
            ),
        )
        assert out.status == 'completed'
        assert out.dimensions['length_cm'] == pytest.approx(40.0, rel=0.06)
        assert out.dimensions['width_cm'] == pytest.approx(20.0, rel=0.08)
        assert out.dimensions['height_cm'] == pytest.approx(10.0, rel=0.02)
        expected_vol = out.dimensions['length_cm'] * out.dimensions['width_cm'] * out.dimensions['height_cm']
        assert out.volume['volume_cm3'] == pytest.approx(expected_vol, rel=0.01)
    finally:
        os.remove(path)


def test_sample_kraft_box_auto_detects_calibration_card():
    sample_path = os.path.join(settings.SAMPLE_MEDIA_DIR, 'sample-kraft-box.jpg')
    if not os.path.exists(sample_path):
        pytest.skip('Sample image not found.')
    out = analyze_package_images(sample_path)
    assert out.status == 'completed'
    assert out.calibration['method'] == 'reference_card_auto'
    assert out.calibration['px_per_cm'] > 10
    assert out.dimensions['length_cm'] > out.dimensions['width_cm'] > 0
    assert out.volume['volume_litres'] > 0


def test_perspective_correction_and_label_clamping():
    from computer_vision.dimension_estimation import apply_perspective_correction
    from computer_vision.visualization import _draw_label

    img = np.full((300, 400, 3), 240, dtype=np.uint8)
    quad = np.array([[50, 60], [310, 50], [330, 220], [40, 230]], dtype=np.float32)
    warped, major, minor = apply_perspective_correction(img, quad)
    assert warped.size > 0
    assert major >= minor > 100

    # Drawing far outside top-right edge must clamp cleanly without error
    _draw_label(img, 'L: 42.5 cm', (999, -40))
    assert img.shape == (300, 400, 3)
    # Verify pixels near top-right edge were painted inside frame
    assert np.any(img[:40, -140:] < 240)


def test_local_classifier_training_metrics_and_confusion_matrix():
    import tempfile
    from computer_vision.model_training import train_local_package_classifier

    fd, out_path = tempfile.mkstemp(suffix='.pkl')
    os.close(fd)
    try:
        metrics = train_local_package_classifier(output_path=out_path)
        assert 0.80 <= metrics['accuracy'] <= 1.0
        assert 0.80 <= metrics['precision_macro'] <= 1.0
        assert 0.80 <= metrics['recall_macro'] <= 1.0
        assert 0.80 <= metrics['macro_f1'] <= 1.0
        assert metrics['avg_inference_ms'] >= 0.0
        cm = metrics['confusion_matrix']
        assert len(cm) == 6 and all(len(row) == 6 for row in cm)
    finally:
        os.remove(out_path)
