import numpy as np
import pytest
from computer_vision.model_training.augmentation import (
    add_gaussian_noise,
    adjust_brightness,
    center_crop_ratio,
    flip_horizontal,
)


def test_augmentation_transforms():
    img = np.full((60, 80, 3), 100, dtype=np.uint8)
    assert adjust_brightness(img, 1.5).mean() == pytest.approx(150.0)
    noisy = add_gaussian_noise(img, sigma=10.0, seed=42)
    assert noisy.shape == img.shape and not np.array_equal(noisy, img)
    assert flip_horizontal(img).shape == img.shape
    cropped = center_crop_ratio(img, 0.5)
    assert cropped.shape == (30, 40, 3)
    with pytest.raises(ValueError):
        center_crop_ratio(img, 0.1)
