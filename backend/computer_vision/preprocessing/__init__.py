"""Image validation, quality assessment, and preprocessing."""
from dataclasses import dataclass, asdict
from typing import Tuple, Dict, Any
import cv2
import numpy as np


MAX_PROCESSING_DIM = 1024
MIN_IMAGE_DIM = 200
BLUR_VARIANCE_THRESHOLD = 35.0
DARK_MEAN_THRESHOLD = 28.0
BRIGHT_MEAN_THRESHOLD = 240.0


@dataclass
class ImageQualityReport:
    width: int
    height: int
    blur_score: float
    brightness: float
    contrast: float
    is_blurry: bool
    is_too_dark: bool
    is_too_bright: bool
    is_too_small: bool
    quality_score: float
    issues: list[str]

    @property
    def is_acceptable(self) -> bool:
        return not (self.is_too_small or self.is_too_dark or self.is_too_bright or (self.is_blurry and self.blur_score < 18.0))

    def to_dict(self) -> Dict[str, Any]:
        data = asdict(self)
        data['is_acceptable'] = self.is_acceptable
        return data


@dataclass
class PreprocessedImage:
    original_bgr: np.ndarray
    resized_bgr: np.ndarray
    denoised_bgr: np.ndarray
    enhanced_bgr: np.ndarray
    gray: np.ndarray
    normalized: np.ndarray
    scale_factor: float
    quality: ImageQualityReport


def load_image_bgr(image_path: str) -> np.ndarray:
    """Safely load an image from disk as BGR numpy array."""
    data = np.fromfile(image_path, dtype=np.uint8)
    img = cv2.imdecode(data, cv2.IMREAD_COLOR)
    if img is None or img.size == 0:
        raise ValueError('Unable to decode image file. Please upload a valid JPG, JPEG, PNG, or WEBP image.')
    return img


def assess_image_quality(image_bgr: np.ndarray) -> ImageQualityReport:
    h, w = image_bgr.shape[:2]
    gray = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2GRAY)
    blur_score = float(cv2.Laplacian(gray, cv2.CV_64F).var())
    brightness = float(np.mean(gray))
    contrast = float(np.std(gray))

    issues: list[str] = []
    is_too_small = min(h, w) < MIN_IMAGE_DIM
    is_blurry = blur_score < BLUR_VARIANCE_THRESHOLD
    is_too_dark = brightness < DARK_MEAN_THRESHOLD
    is_too_bright = brightness > BRIGHT_MEAN_THRESHOLD

    if is_too_small:
        issues.append(f'Image resolution ({w}x{h}) is too low; use at least {MIN_IMAGE_DIM}px on the shortest side.')
    if is_blurry:
        issues.append(f'Image appears blurry (sharpness score {blur_score:.1f}). Capture with steady focus.')
    if is_too_dark:
        issues.append('Image is too dark for reliable edge detection. Improve lighting.')
    if is_too_bright:
        issues.append('Image is overexposed. Reduce glare or direct flash.')
    if contrast < 14.0:
        issues.append('Low contrast between package and background.')

    # Composite quality score in [0, 1]
    sharpness_norm = min(1.0, blur_score / 220.0)
    contrast_norm = min(1.0, contrast / 55.0)
    brightness_norm = 1.0 - min(1.0, abs(brightness - 135.0) / 135.0)
    res_norm = min(1.0, min(h, w) / 640.0)
    quality_score = float(np.clip(0.35 * sharpness_norm + 0.25 * contrast_norm + 0.2 * brightness_norm + 0.2 * res_norm, 0.0, 1.0))

    return ImageQualityReport(
        width=w,
        height=h,
        blur_score=round(blur_score, 2),
        brightness=round(brightness, 2),
        contrast=round(contrast, 2),
        is_blurry=is_blurry,
        is_too_dark=is_too_dark,
        is_too_bright=is_too_bright,
        is_too_small=is_too_small,
        quality_score=round(quality_score, 3),
        issues=issues,
    )


def resize_with_aspect(image_bgr: np.ndarray, max_dim: int = MAX_PROCESSING_DIM) -> Tuple[np.ndarray, float]:
    h, w = image_bgr.shape[:2]
    largest = max(h, w)
    if largest <= max_dim:
        return image_bgr.copy(), 1.0
    scale = max_dim / float(largest)
    resized = cv2.resize(image_bgr, (int(round(w * scale)), int(round(h * scale))), interpolation=cv2.INTER_AREA)
    return resized, scale


def enhance_contrast_clahe(image_bgr: np.ndarray) -> np.ndarray:
    lab = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2LAB)
    l_ch, a_ch, b_ch = cv2.split(lab)
    clahe = cv2.createCLAHE(clipLimit=2.2, tileGridSize=(8, 8))
    l_eq = clahe.apply(l_ch)
    merged = cv2.merge((l_eq, a_ch, b_ch))
    return cv2.cvtColor(merged, cv2.COLOR_LAB2BGR)


def preprocess_image(image_path: str, max_dim: int = MAX_PROCESSING_DIM) -> PreprocessedImage:
    """Execute full preprocessing step: load, assess quality, resize, denoise, enhance, normalize."""
    original = load_image_bgr(image_path)
    quality = assess_image_quality(original)
    resized, scale = resize_with_aspect(original, max_dim=max_dim)
    denoised = cv2.bilateralFilter(resized, d=7, sigmaColor=55, sigmaSpace=55)
    enhanced = enhance_contrast_clahe(denoised)
    gray = cv2.cvtColor(enhanced, cv2.COLOR_BGR2GRAY)
    gray = cv2.GaussianBlur(gray, (5, 5), 0)
    normalized = enhanced.astype(np.float32) / 255.0

    return PreprocessedImage(
        original_bgr=original,
        resized_bgr=resized,
        denoised_bgr=denoised,
        enhanced_bgr=enhanced,
        gray=gray,
        normalized=normalized,
        scale_factor=scale,
        quality=quality,
    )
