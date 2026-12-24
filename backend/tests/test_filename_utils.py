from datetime import datetime, timezone
import pytest
from reports.filename_utils import build_report_filename


def test_build_report_filename():
    ts = datetime(2026, 12, 24, 9, 0, tzinfo=timezone.utc)
    assert build_report_filename("PackVision Report", "PDF", "PV-104/A", ts) == "packvision-report_pv-104-a_20261224.pdf"
    assert build_report_filename("measurements", ".csv", timestamp=ts) == "measurements_20261224.csv"
    with pytest.raises(ValueError):
        build_report_filename("bad", "exe", timestamp=ts)
