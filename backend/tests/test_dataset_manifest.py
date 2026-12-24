import pytest
from computer_vision.model_training.dataset_manifest import (
    compute_bytes_sha256,
    compute_label_distribution,
)


def test_dataset_manifest_helpers():
    dist = compute_label_distribution(["box", "carton", "box", " ", "parcel"])
    assert dist == {"box": 2, "carton": 1, "parcel": 1}
    digest = compute_bytes_sha256(b"packvision")
    assert len(digest) == 64
    assert digest == compute_bytes_sha256(b"packvision")
    with pytest.raises(TypeError):
        compute_bytes_sha256("not-bytes")  # type: ignore[arg-type]
