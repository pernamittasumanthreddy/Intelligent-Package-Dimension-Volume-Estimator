import os
from django.conf import settings
from django.core.exceptions import ValidationError
from PIL import Image


def validate_uploaded_image(uploaded_file):
    """Validate uploaded package image extension, size, and real image integrity."""
    ext = os.path.splitext(uploaded_file.name or '')[1].lower()
    if ext not in settings.ALLOWED_IMAGE_EXTENSIONS:
        raise ValidationError(
            f'Unsupported file format "{ext}". Please upload JPG, JPEG, PNG, or WEBP images.'
        )

    if uploaded_file.size > settings.MAX_UPLOAD_SIZE_BYTES:
        max_mb = settings.MAX_UPLOAD_SIZE_BYTES // (1024 * 1024)
        raise ValidationError(f'Image exceeds the maximum allowed size of {max_mb} MB.')

    try:
        pos = uploaded_file.tell()
        img = Image.open(uploaded_file)
        img.verify()
        uploaded_file.seek(pos)
    except Exception as exc:
        raise ValidationError('Uploaded file is corrupted or is not a valid image.') from exc
