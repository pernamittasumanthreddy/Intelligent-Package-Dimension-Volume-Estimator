"""Safe XML/HTML escaping and truncation helpers for ReportLab PDF generation."""

from __future__ import annotations

import html


def escape_pdf_text(value: object, max_length: int = 240) -> str:
    """Convert any value into an escaped single-line string safe for ReportLab Paragraphs."""
    if max_length < 4:
        raise ValueError("max_length must be at least 4.")
    raw = "" if value is None else str(value)
    collapsed = " ".join(raw.replace("\x00", "").split())
    if len(collapsed) > max_length:
        collapsed = collapsed[: max_length - 3].rstrip() + "..."
    return html.escape(collapsed, quote=True)


def format_optional_metric(value: float | None, suffix: str = "", precision: int = 2) -> str:
    """Format an optional numeric metric for tabular PDF display."""
    if value is None:
        return "N/A"
    if precision < 0 or precision > 6:
        raise ValueError("precision must be between 0 and 6.")
    return f"{float(value):.{precision}f}{suffix}"
