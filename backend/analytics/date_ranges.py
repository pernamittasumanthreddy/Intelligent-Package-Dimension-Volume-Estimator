"""Date bucket generation and validation helpers for analytics dashboards."""

from __future__ import annotations

from datetime import date, timedelta


def last_n_dates(days: int = 7, end_date: date | None = None) -> list[date]:
    """Return an ascending list of ``days`` calendar dates ending on ``end_date``."""
    if days < 1 or days > 365:
        raise ValueError("days must be between 1 and 365.")
    anchor = end_date or date.today()
    start = anchor - timedelta(days=days - 1)
    return [start + timedelta(days=offset) for offset in range(days)]


def fill_daily_series(
    counts_by_date: dict[date, int | float],
    days: int = 7,
    end_date: date | None = None,
) -> list[dict[str, object]]:
    """Fill missing calendar days with zeros for continuous trend charts."""
    series: list[dict[str, object]] = []
    for day in last_n_dates(days=days, end_date=end_date):
        series.append({"date": day.isoformat(), "value": counts_by_date.get(day, 0)})
    return series
