"""Grey-world automatic white balance helper for warehouse lighting correction."""
import numpy as np


def apply_grey_world_white_balance(image_bgr: np.ndarray) -> np.ndarray:
    """Balance B/G/R channel means toward the global image luminance mean."""
    if image_bgr is None or image_bgr.size == 0 or image_bgr.ndim != 3:
        raise ValueError('Input must be a non-empty 3-channel BGR image.')
    img_f = image_bgr.astype(np.float32)
    channel_means = img_f.mean(axis=(0, 1))
    gray_mean = float(channel_means.mean())
    if gray_mean < 1e-3:
        return image_bgr.copy()
    scales = np.where(channel_means > 1e-3, gray_mean / channel_means, 1.0)
    scales = np.clip(scales, 0.5, 2.0)
    balanced = np.clip(img_f * scales.reshape(1, 1, 3), 0, 255)
    return balanced.astype(np.uint8)
