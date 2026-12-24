from io import BytesIO
from PIL import Image
import pytest
from packages.image_info import extract_image_metadata


def test_extract_image_metadata():
    buf = BytesIO()
    Image.new("RGB", (400, 200), color=(244, 119, 56)).save(buf, format="PNG")
    meta = extract_image_metadata(buf.getvalue())
    assert meta["width"] == 400 and meta["height"] == 200
    assert meta["aspect_ratio"] == 2.0
    assert meta["format"] == "PNG"
    assert meta["exif_orientation"] == 1
    with pytest.raises(ValueError):
        extract_image_metadata(b"")
