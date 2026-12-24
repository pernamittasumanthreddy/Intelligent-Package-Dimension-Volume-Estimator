from datetime import date
import pytest
from analytics.date_ranges import fill_daily_series, last_n_dates


def test_date_ranges_and_fill():
    end = date(2026, 12, 24)
    days = last_n_dates(3, end_date=end)
    assert days == [date(2026, 12, 22), date(2026, 12, 23), date(2026, 12, 24)]
    series = fill_daily_series({date(2026, 12, 23): 5}, days=3, end_date=end)
    assert [row["value"] for row in series] == [0, 5, 0]
    with pytest.raises(ValueError):
        last_n_dates(0)
