"""Semantic version parsing and comparison helpers for ModelVersion records."""

from __future__ import annotations

import re

_SEMVER_RE = re.compile(r"^v?(\d+)\.(\d+)\.(\d+)$")


def parse_semver(version: str) -> tuple[int, int, int]:
    """Parse a semantic version string such as ``1.2.3`` or ``v1.2.3`` into a tuple."""
    match = _SEMVER_RE.match((version or "").strip())
    if not match:
        raise ValueError(f"Invalid semantic version: {version!r}")
    return int(match.group(1)), int(match.group(2)), int(match.group(3))


def is_newer_version(candidate: str, current: str) -> bool:
    """Return True if ``candidate`` is strictly newer than ``current``."""
    return parse_semver(candidate) > parse_semver(current)


def bump_patch(version: str) -> str:
    """Increment the patch segment of a semantic version string."""
    major, minor, patch = parse_semver(version)
    return f"{major}.{minor}.{patch + 1}"
