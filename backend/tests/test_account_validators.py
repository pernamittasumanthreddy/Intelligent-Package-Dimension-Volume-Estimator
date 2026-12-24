import pytest
from accounts.validators import normalize_email_address, normalize_phone


def test_account_validators():
    assert normalize_phone('+1  415-555-0199') == '+1 415-555-0199'
    assert normalize_phone('') == ''
    assert normalize_email_address('  USER@Example.COM ') == 'user@example.com'
    with pytest.raises(ValueError):
        normalize_phone('abc')
    with pytest.raises(ValueError):
        normalize_email_address('invalid-email')
