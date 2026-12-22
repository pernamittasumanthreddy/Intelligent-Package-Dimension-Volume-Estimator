"""Package & background segmentation using thresholding, color distance, and morphology."""
from dataclasses import dataclass
import cv2
import numpy as np


@dataclass
class SegmentationResult:
    foreground_mask: np.ndarray
    adaptive_mask: np.ndarray
    edge_mask: np.ndarray
    background_color_lab: np.ndarray
    foreground_coverage: float


def estimate_background_color_lab(image_bgr: np.ndarray) -> np.ndarray:
    """Estimate dominant background color from image border pixels in LAB space."""
    lab = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2LAB).astype(np.float32)
    h, w = lab.shape[:2]
    border = max(8, min(h, w) // 18)
    samples = np.concatenate([
        lab[:border, :, :].reshape(-1, 3),
        lab[-border:, :, :].reshape(-1, 3),
        lab[:, :border, :].reshape(-1, 3),
        lab[:, -border:, :].reshape(-1, 3),
    ], axis=0)
    return np.median(samples, axis=0)


def segment_foreground(enhanced_bgr: np.ndarray, gray: np.ndarray) -> SegmentationResult:
    """Segment candidate package & reference objects from background."""
    h, w = gray.shape[:2]
    bg_lab = estimate_background_color_lab(enhanced_bgr)
    lab = cv2.cvtColor(enhanced_bgr, cv2.COLOR_BGR2LAB).astype(np.float32)

    # Color distance from estimated background (strongly emphasize chromaticity to reject neutral shadows)
    diff = lab - bg_lab.reshape(1, 1, 3)
    chroma_dist = np.sqrt(diff[:, :, 1] ** 2 + diff[:, :, 2] ** 2)
    luma_drop = bg_lab[0] - lab[:, :, 0]
    # Neutral drop shadows lower luminance with low chromatic shift compared to kraft/colored packaging
    is_shadow = (luma_drop > 4.0) & (luma_drop < 72.0) & (chroma_dist < 10.5)

    color_dist = np.sqrt((0.40 * diff[:, :, 0]) ** 2 + (1.85 * diff[:, :, 1]) ** 2 + (1.85 * diff[:, :, 2]) ** 2)
    color_dist = np.where(is_shadow, color_dist * 0.22, color_dist)
    dist_u8 = np.clip(color_dist * 3.2, 0, 255).astype(np.uint8)
    _, color_mask = cv2.threshold(dist_u8, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    color_mask[is_shadow] = 0

    # Guard against very noisy low-difference frames
    if float(np.mean(color_mask > 0)) > 0.82:
        color_mask = (dist_u8 > np.percentile(dist_u8, 65)).astype(np.uint8) * 255

    # Adaptive thresholding for crisp edge silhouettes
    adaptive_mask = cv2.adaptiveThreshold(
        gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY_INV, 25, 6
    )

    # Multi-scale Canny edge map
    median_val = float(np.median(gray))
    low_t = int(max(18, 0.55 * median_val))
    high_t = int(min(220, 1.45 * median_val))
    edges = cv2.Canny(gray, low_t, high_t)
    kernel_close = cv2.getStructuringElement(cv2.MORPH_RECT, (7, 7))
    kernel_open = cv2.getStructuringElement(cv2.MORPH_RECT, (5, 5))
    edge_closed = cv2.morphologyEx(edges, cv2.MORPH_CLOSE, kernel_close, iterations=2)

    # Combine color segmentation with closed edges
    combined = cv2.bitwise_or(color_mask, edge_closed)
    combined = cv2.morphologyEx(combined, cv2.MORPH_CLOSE, kernel_close, iterations=2)
    combined = cv2.morphologyEx(combined, cv2.MORPH_OPEN, kernel_open, iterations=1)

    # Fill interior holes using external contours
    filled = np.zeros_like(combined)
    contours, _ = cv2.findContours(combined, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    min_area = 0.004 * h * w
    for cnt in contours:
        if cv2.contourArea(cnt) >= min_area:
            cv2.drawContours(filled, [cnt], -1, 255, thickness=cv2.FILLED)

    # Fallback if combined was empty
    if np.count_nonzero(filled) < 0.01 * h * w:
        filled = cv2.morphologyEx(adaptive_mask, cv2.MORPH_CLOSE, kernel_close, iterations=2)

    # Try lightweight GrabCut refinement when mask coverage looks reasonable
    coverage = float(np.count_nonzero(filled)) / float(h * w)
    if 0.05 < coverage < 0.78:
        try:
            gc_mask = np.where(filled > 0, cv2.GC_PR_FGD, cv2.GC_PR_BGD).astype(np.uint8)
            border = 4
            gc_mask[:border, :] = cv2.GC_BGD
            gc_mask[-border:, :] = cv2.GC_BGD
            gc_mask[:, :border] = cv2.GC_BGD
            gc_mask[:, -border:] = cv2.GC_BGD
            bgd_model = np.zeros((1, 65), np.float64)
            fgd_model = np.zeros((1, 65), np.float64)
            cv2.grabCut(enhanced_bgr, gc_mask, None, bgd_model, fgd_model, 2, cv2.GC_INIT_WITH_MASK)
            refined = np.where((gc_mask == cv2.GC_FGD) | (gc_mask == cv2.GC_PR_FGD), 255, 0).astype(np.uint8)
            refined[is_shadow] = 0
            refined_cov = float(np.count_nonzero(refined)) / float(h * w)
            if 0.03 < refined_cov < 0.85:
                filled = refined
                coverage = refined_cov
        except cv2.error:
            pass

    return SegmentationResult(
        foreground_mask=filled,
        adaptive_mask=adaptive_mask,
        edge_mask=edges,
        background_color_lab=bg_lab,
        foreground_coverage=round(coverage, 4),
    )
