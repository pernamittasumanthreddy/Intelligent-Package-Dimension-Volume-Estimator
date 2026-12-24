"""Dataset manifest checksum and class-distribution helpers for ML training runs."""

from __future__ import annotations

import hashlib
from collections import Counter
from collections.abc import Iterable


def compute_label_distribution(labels: Iterable[str]) -> dict[str, int]:
    """Return sorted class counts across a training or validation split."""
    counts = Counter(str(label).strip() for label in labels if str(label).strip())
    return dict(sorted(counts.items()))


def compute_bytes_sha256(payload: bytes) -> str:
    """Compute a deterministic SHA-256 hex digest for dataset reproducibility tracking."""
    if not isinstance(payload, (bytes, bytearray)):
        raise TypeError("payload must be bytes.")
    return hashlib.sha256(bytes(payload)).hexdigest()
