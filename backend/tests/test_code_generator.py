import pytest
from packages.code_generator import generate_package_code


def test_generate_package_code():
    code = generate_package_code("pkg", length=8)
    assert code.startswith("PKG-") and len(code) == 12
    assert code != generate_package_code("pkg", length=8)
    with pytest.raises(ValueError):
        generate_package_code("PV", length=2)
