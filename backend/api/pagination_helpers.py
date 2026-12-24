"""Safe integer pagination clamping utilities for DRF list endpoints."""

from __future__ import annotations


def clamp_pagination(page: object, page_size: object, default_size: int = 20, max_size: int = 100) -> tuple[int, int]:
    """Parse and clamp ``page`` and ``page_size`` query parameters safely."""
    try:
        parsed_page = int(str(page).strip()) if page not in (None, "") else 1
    except (TypeError, ValueError):
        parsed_page = 1
    try:
        parsed_size = int(str(page_size).strip()) if page_size not in (None, "") else default_size
    except (TypeError, ValueError):
        parsed_size = default_size
    return max(1, parsed_page), max(1, min(max_size, parsed_size))
