import pytest
from notifications.formatters import normalize_level, summarize_message


def test_notification_formatters():
    assert normalize_level(" WARNING ") == "warning"
    assert summarize_message("Line one\n\n  line two", max_chars=40) == "Line one line two"
    assert summarize_message("A" * 30, max_chars=12) == "AAAAAAAAA..."
    with pytest.raises(ValueError):
        normalize_level("critical")
    with pytest.raises(ValueError):
        summarize_message("short", max_chars=5)
