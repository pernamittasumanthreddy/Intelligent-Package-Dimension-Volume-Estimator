"""Password strength scoring helper aligned with the frontend indicator."""

from __future__ import annotations

import re


def score_password_strength(password: str) -> dict[str, object]:
    """Score a candidate password from 0 to 5 with actionable rule feedback."""
    pwd = password or ""
    checks = {
        "min_length": len(pwd) >= 8,
        "has_upper": bool(re.search(r"[A-Z]", pwd)),
        "has_lower": bool(re.search(r"[a-z]", pwd)),
        "has_digit": bool(re.search(r"\d", pwd)),
        "has_symbol": bool(re.search(r"[^A-Za-z0-9]", pwd)),
    }
    score = sum(1 for passed in checks.values() if passed)
    if score <= 2:
        label = "weak"
    elif score <= 4:
        label = "medium"
    else:
        label = "strong"
    return {"score": score, "label": label, "checks": checks}
