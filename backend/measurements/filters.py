"""Safe query parameter parsing helpers for measurement filtering APIs."""
from datetime import date
from typing import Optional


def parse_iso_date(raw: Optional[str]) -> Optional[date]:
    if not raw or not str(raw).strip():
        return None
    return date.fromisoformat(str(raw).strip()[:10])


def parse_positive_float(raw: object) -> Optional[float]:
    if raw in (None, '', 'null', 'undefined'):
        return None
    try:
        val = float(raw)
        return val if val > 0 else None
    except (TypeError, ValueError):
        return None
