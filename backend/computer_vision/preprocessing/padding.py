"""Aspect-preserving square letterbox padding for CNN input tensors."""
import cv2
import numpy as np


def letterbox_square(image_bgr: np.ndarray, size: int = 224, pad_color=(29, 26, 23)) -> np.ndarray:
    if size < 16:
        raise ValueError('Target size must be >= 16.')
    h, w = image_bgr.shape[:2]
    scale = size / float(max(h, w))
    nw, nh = max(1, int(round(w * scale))), max(1, int(round(h * scale)))
    resized = cv2.resize(image_bgr, (nw, nh), interpolation=cv2.INTER_AREA)
    canvas = np.full((size, size, 3), pad_color, dtype=np.uint8)
    y0 = (size - nh) // 2
    x0 = (size - nw) // 2
    canvas[y0:y0 + nh, x0:x0 + nw] = resized
    return canvas
