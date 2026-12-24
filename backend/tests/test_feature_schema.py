import pytest
from computer_vision.model_training.feature_schema import (
    FEATURE_NAMES,
    feature_vector_to_dict,
    validate_feature_vector,
)


def test_feature_schema():
    vec = [1.5, 0.85, 0.96, 0.72, 25.0, 90.0, 180.0, 0.08]
    mapping = feature_vector_to_dict(vec)
    assert len(mapping) == len(FEATURE_NAMES)
    assert mapping["aspect_ratio"] == 1.5
    with pytest.raises(ValueError):
        validate_feature_vector([1.0, 2.0])
    with pytest.raises(ValueError):
        validate_feature_vector([float("nan")] * len(FEATURE_NAMES))
