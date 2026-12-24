"""Feature schema definitions for package-type descriptor classifiers."""

from __future__ import annotations

FEATURE_NAMES: tuple[str, ...] = (
    "aspect_ratio",
    "extent",
    "solidity",
    "circularity",
    "hue_mean",
    "saturation_mean",
    "value_mean",
    "edge_density",
)


def validate_feature_vector(features: list[float] | tuple[float, ...]) -> list[float]:
    """Validate that a descriptor vector matches ``FEATURE_NAMES`` length and has finite floats."""
    import math

    if len(features) != len(FEATURE_NAMES):
        raise ValueError(f"Expected {len(FEATURE_NAMES)} features, received {len(features)}.")
    cleaned: list[float] = []
    for name, val in zip(FEATURE_NAMES, features):
        fval = float(val)
        if not math.isfinite(fval):
            raise ValueError(f"Feature {name!r} must be finite.")
        cleaned.append(fval)
    return cleaned


def feature_vector_to_dict(features: list[float] | tuple[float, ...]) -> dict[str, float]:
    """Map a validated feature vector to a named dictionary for logging and diagnostics."""
    return dict(zip(FEATURE_NAMES, validate_feature_vector(features)))
