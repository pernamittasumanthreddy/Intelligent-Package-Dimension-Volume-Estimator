"""Reusable morphological mask cleanup and hole-filling utilities."""
import cv2
import numpy as np


def clean_binary_mask(mask: np.ndarray, close_kernel: int = 7, open_kernel: int = 5) -> np.ndarray:
    kc = cv2.getStructuringElement(cv2.MORPH_RECT, (close_kernel, close_kernel))
    ko = cv2.getStructuringElement(cv2.MORPH_RECT, (open_kernel, open_kernel))
    closed = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, kc, iterations=1)
    return cv2.morphologyEx(closed, cv2.MORPH_OPEN, ko, iterations=1)


def fill_external_holes(mask: np.ndarray) -> np.ndarray:
    filled = np.zeros_like(mask)
    contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if contours:
        cv2.drawContours(filled, contours, -1, 255, thickness=cv2.FILLED)
    return filled
