import pytest
from accounts.role_helpers import is_admin_role, normalize_role


def test_role_helpers():
    assert normalize_role("STAFF") == "admin"
    assert normalize_role("customer") == "customer"
    assert is_admin_role("admin") is True
    assert is_admin_role("customer") is False
    assert is_admin_role("ghost") is False
    with pytest.raises(ValueError):
        normalize_role("ghost")
