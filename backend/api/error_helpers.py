"""Consistent JSON error envelope builders for REST API responses."""

from __future__ import annotations


def build_error_payload(
    message: str,
    code: str = "bad_request",
    details: dict[str, object] | None = None,
) -> dict[str, object]:
    """Construct a structured, frontend-friendly API error payload."""
    payload: dict[str, object] = {
        "error": {
            "code": (code or "bad_request").strip().lower(),
            "message": (message or "Request failed.").strip(),
        }
    }
    if details:
        payload["error"]["details"] = details  # type: ignore[index]
    return payload
