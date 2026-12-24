"""Local OpenCV data augmentation transforms for parcel classifier training."""
import cv2
import numpy as np


def adjust_brightness(image_bgr: np.ndarray, factor: float) -> np.ndarray:
    """Scale pixel brightness safely within [0, 255]."""
    return np.clip(image_bgr.astype(np.float32) * float(factor), 0, 255).astype(np.uint8)


def add_gaussian_noise(image_bgr: np.ndarray, sigma: float = 8.0, seed: int = 0) -> np.ndarray:
    """Inject reproducible zero-mean Gaussian sensor noise."""
    rng = np.random.default_rng(seed)
    noise = rng.normal(0.0, sigma, image_bgr.shape)
    return np.clip(image_bgr.astype(np.float32) + noise, 0, 255).astype(np.uint8)


def flip_horizontal(image_bgr: np.ndarray) -> np.ndarray:
    return cv2.flip(image_bgr, 1)


def center_crop_ratio(image_bgr: np.ndarray, ratio: float = 0.85) -> np.ndarray:
    if not (0.2 <= ratio <= 1.0):
        raise ValueError('Crop ratio must be between 0.2 and 1.0.')
    h, w = image_bgr.shape[:2]
    nh, nw = int(h * ratio), int(w * ratio)
    y0 = (h - nh) // 2
    x0 = (w - nw) // 2
    return image_bgr[y0:y0 + nh, x0:x0 + nw].copy()
