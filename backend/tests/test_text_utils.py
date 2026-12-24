import pytest
from reports.text_utils import escape_pdf_text, format_optional_metric


def test_escape_pdf_text_and_metrics():
    assert escape_pdf_text("<b>Box & Tape</b>\n  Fragile") == "&lt;b&gt;Box &amp; Tape&lt;/b&gt; Fragile"
    assert escape_pdf_text(None) == ""
    assert escape_pdf_text("A" * 20, max_length=10) == "AAAAAAA..."
    assert format_optional_metric(12.345, " cm", precision=1) == "12.3 cm"
    assert format_optional_metric(None, " cm") == "N/A"
    with pytest.raises(ValueError):
        escape_pdf_text("ok", max_length=2)
    with pytest.raises(ValueError):
        format_optional_metric(1.0, precision=8)
