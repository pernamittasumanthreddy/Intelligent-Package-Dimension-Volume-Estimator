import pytest
from model_management.versioning import bump_patch, is_newer_version, parse_semver


def test_model_versioning():
    assert parse_semver("v1.4.2") == (1, 4, 2)
    assert is_newer_version("1.5.0", "1.4.9") is True
    assert is_newer_version("1.4.0", "1.4.0") is False
    assert bump_patch("2.0.3") == "2.0.4"
    with pytest.raises(ValueError):
        parse_semver("1.2-beta")
