"""Bi-directional label encoder for local package type classification classes."""
from typing import List
from . import PACKAGE_TYPES


def encode_package_label(label: str, classes: List[str] | None = None) -> int:
    vocab = classes or PACKAGE_TYPES
    if label not in vocab:
        raise KeyError(f'Unknown package type "{label}".')
    return vocab.index(label)


def decode_package_label(index: int, classes: List[str] | None = None) -> str:
    vocab = classes or PACKAGE_TYPES
    if index < 0 or index >= len(vocab):
        raise IndexError(f'Class index {index} out of range.')
    return vocab[index]
