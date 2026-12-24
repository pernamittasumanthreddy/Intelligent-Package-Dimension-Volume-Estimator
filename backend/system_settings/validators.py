"""Typed validation rules for administrator-configured system settings."""

from __future__ import annotations


def validate_volumetric_divisor(value: float | int) -> int:
    """Validate courier volumetric divisor (typical range 3000..10000 cm3/kg)."""
    divisor = int(value)
    if divisor < 1000 or divisor > 20000:
        raise ValueError("Volumetric divisor must be between 1000 and 20000.")
    return divisor


def validate_max_upload_mb(value: float | int) -> int:
    """Validate maximum image upload size limit in megabytes."""
    size_mb = int(value)
    if size_mb < 1 or size_mb > 100:
        raise ValueError("Max upload size must be between 1 and 100 MB.")
    return size_mb


def validate_retention_days(value: float | int) -> int:
    """Validate data retention window in calendar days."""
    days = int(value)
    if days < 7 or days > 3650:
        raise ValueError("Retention days must be between 7 and 3650.")
    return days
