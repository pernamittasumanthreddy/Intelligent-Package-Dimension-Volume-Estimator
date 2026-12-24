"""Safe download filename builders for PDF, CSV, and JSON report exports."""

from __future__ import annotations

import re
from datetime import datetime, timezone

_SAFE_RE = re.compile(r"[^A-Za-z0-9_-]+")


def build_report_filename(
    prefix: str,
    extension: str,
    identifier: str | int | None = None,
    timestamp: datetime | None = None,
) -> str:
    """Build a deterministic, HTTP-header-safe download filename."""
    clean_prefix = _SAFE_RE.sub("-", (prefix or "report").strip()).strip("-").lower() or "report"
    clean_ext = (extension or "pdf").strip().lstrip(".").lower()
    if clean_ext not in {"pdf", "csv", "json"}:
        raise ValueError(f"Unsupported report extension: {extension!r}")
    parts = [clean_prefix]
    if identifier is not None and str(identifier).strip():
        clean_id = _SAFE_RE.sub("-", str(identifier).strip()).strip("-").lower()
        if clean_id:
            parts.append(clean_id[:32])
    ts = timestamp or datetime.now(timezone.utc)
    parts.append(ts.strftime("%Y%m%d"))
    return f"{'_'.join(parts)}.{clean_ext}"
