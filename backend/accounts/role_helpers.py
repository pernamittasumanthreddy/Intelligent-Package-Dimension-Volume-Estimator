"""Role comparison and normalization helpers for RBAC checks."""

from __future__ import annotations

ADMIN_ROLES = frozenset({"admin", "superuser", "staff"})
CUSTOMER_ROLES = frozenset({"customer", "user", "operator"})


def normalize_role(role: str | None) -> str:
    """Normalize arbitrary role strings to canonical lowercase values."""
    clean = (role or "customer").strip().lower()
    if clean in ADMIN_ROLES:
        return "admin"
    if clean in CUSTOMER_ROLES:
        return "customer"
    raise ValueError(f"Unknown role: {role!r}")


def is_admin_role(role: str | None) -> bool:
    """Return True when the given role maps to administrative privileges."""
    try:
        return normalize_role(role) == "admin"
    except ValueError:
        return False
