"""Notification severity validation and summary formatting utilities."""

from __future__ import annotations

VALID_LEVELS = frozenset({"info", "success", "warning", "error"})


def normalize_level(level: str) -> str:
    """Validate and lowercase a notification severity level."""
    normalized = (level or "info").strip().lower()
    if normalized not in VALID_LEVELS:
        raise ValueError(f"Unsupported notification level: {level!r}")
    return normalized


def summarize_message(message: str, max_chars: int = 120) -> str:
    """Collapse whitespace and truncate long notification bodies for compact badges."""
    if max_chars < 10:
        raise ValueError("max_chars must be at least 10.")
    clean = " ".join((message or "").split())
    if len(clean) <= max_chars:
        return clean
    return clean[: max_chars - 3].rstrip() + "..."
