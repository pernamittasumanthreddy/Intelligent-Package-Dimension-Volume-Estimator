"""Image metadata extraction helper using Pillow."""

from __future__ import annotations

from io import BytesIO
from PIL import Image


def extract_image_metadata(raw_bytes: bytes) -> dict[str, object]:
    """Read basic dimensions, aspect ratio, format, and EXIF orientation from image bytes."""
    if not raw_bytes:
        raise ValueError("Image payload is empty.")
    with Image.open(BytesIO(raw_bytes)) as img:
        width, height = img.size
        exif = img.getexif() if hasattr(img, "getexif") else {}
        orientation = int(exif.get(274, 1)) if exif else 1
        aspect_ratio = round(width / height, 4) if height > 0 else 0.0
        return {
            "width": width,
            "height": height,
            "aspect_ratio": aspect_ratio,
            "format": (img.format or "UNKNOWN").upper(),
            "mode": img.mode,
            "exif_orientation": orientation,
            "megapixels": round((width * height) / 1_000_000.0, 3),
        }
