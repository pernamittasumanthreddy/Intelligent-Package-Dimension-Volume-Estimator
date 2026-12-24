"""Tracking and package reference code generation helpers."""

from __future__ import annotations

import secrets
import string

_ALPHABET = string.ascii_uppercase + string.digits


def generate_package_code(prefix: str = "PV", length: int = 8) -> str:
    """Generate a URL-safe human-readable package reference such as ``PV-A1B2C3D4``."""
    if length < 4 or length > 24:
        raise ValueError("length must be between 4 and 24.")
    clean_prefix = "".join(ch for ch in (prefix or "PV").upper() if ch.isalnum()) or "PV"
    token = "".join(secrets.choice(_ALPHABET) for _ in range(length))
    return f"{clean_prefix}-{token}"
