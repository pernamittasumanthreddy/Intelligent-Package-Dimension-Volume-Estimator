import pytest
from analytics.stats_helpers import bucket_histogram, moving_average, safe_percentage


def test_stats_helpers():
    assert safe_percentage(3, 4) == 75.0
    assert safe_percentage(3, 0) == 0.0
    assert moving_average([2, 4, 6, 8], window=2) == [2.0, 3.0, 5.0, 7.0]
    bins = bucket_histogram([0.1, 0.5, 0.75, 1.0], [0.0, 0.5, 1.0])
    assert [b["count"] for b in bins] == [1, 3]
    with pytest.raises(ValueError):
        moving_average([1, 2], window=0)
    with pytest.raises(ValueError):
        bucket_histogram([0.5], [1.0, 0.0])
