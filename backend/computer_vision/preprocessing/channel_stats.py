"""Per-channel mean and standard deviation statistics for image diagnostics."""

from __future__ import annotations

import numpy as np


def compute_channel_stats(image: np.ndarray) -> list[dict[str, float]]:
    """Return min, max, mean, and std for each channel of a 2D or 3D image array."""
    if image is None or image.size == 0:
        raise ValueError("Input image is empty.")
    if image.ndim == 2:
        channels = [image]
    elif image.ndim == 3:
        channels = [image[:, :, i] for i in range(image.shape[2])]
    else:
        raise ValueError("Expected a 2D or 3D image array.")
    stats: list[dict[str, float]] = []
    for ch in channels:
        arr = ch.astype(np.float64)
        stats.append(
            {
                "min": round(float(arr.min()), 2),
                "max": round(float(arr.max()), 2),
                "mean": round(float(arr.mean()), 2),
                "std": round(float(arr.std()), 2),
            }
        )
    return stats
