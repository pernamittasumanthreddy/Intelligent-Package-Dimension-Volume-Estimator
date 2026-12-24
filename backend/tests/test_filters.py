from datetime import date
import pytest
from measurements.filters import parse_iso_date, parse_positive_float


def test_measurement_filters():
    assert parse_iso_date('2026-12-24') == date(2026, 12, 24)
    assert parse_iso_date('') is None
    assert parse_positive_float('12.5') == 12.5
    assert parse_positive_float('-3') is None
    assert parse_positive_float('abc') is None
    with pytest.raises(ValueError):
        parse_iso_date('not-a-date')
