import pytest
from computer_vision.volume_calculation.density import estimate_mass_from_density, list_density_profiles


def test_density_helpers():
    profiles = list_density_profiles()
    assert 'electronics' in profiles
    assert estimate_mass_from_density(10.0, 'electronics') == 5.5
    with pytest.raises(KeyError):
        estimate_mass_from_density(10.0, 'lead')
