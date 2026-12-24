import pytest
from computer_vision.classification.label_encoding import decode_package_label, encode_package_label


def test_label_encoding():
    idx = encode_package_label('Mailer Box')
    assert decode_package_label(idx) == 'Mailer Box'
    with pytest.raises(KeyError):
        encode_package_label('Spaceship')
    with pytest.raises(IndexError):
        decode_package_label(999)
