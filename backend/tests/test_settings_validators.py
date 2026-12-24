import pytest
from system_settings.validators import (
    validate_max_upload_mb,
    validate_retention_days,
    validate_volumetric_divisor,
)


def test_system_settings_validators():
    assert validate_volumetric_divisor(5000) == 5000
    assert validate_max_upload_mb(15) == 15
    assert validate_retention_days(365) == 365
    with pytest.raises(ValueError):
        validate_volumetric_divisor(500)
    with pytest.raises(ValueError):
        validate_max_upload_mb(250)
    with pytest.raises(ValueError):
        validate_retention_days(3)
