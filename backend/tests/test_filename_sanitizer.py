import pytest
from packages.filename_sanitizer import sanitize_upload_filename


def test_sanitize_upload_filename():
    safe = sanitize_upload_filename('../../evil/box photo.jpg')
    assert '/' not in safe and '\\' not in safe and safe.endswith('.jpg')
    with pytest.raises(ValueError):
        sanitize_upload_filename('shell.php.jpg')
    with pytest.raises(ValueError):
        sanitize_upload_filename('notes.txt')
