"""Account contact normalization and validation utilities."""
import re


PHONE_RE = re.compile(r'^\+?[0-9\s\-()]{7,24}$')


def normalize_phone(raw: str) -> str:
    cleaned = (raw or '').strip()
    if not cleaned:
        return ''
    if not PHONE_RE.match(cleaned):
        raise ValueError('Enter a valid phone number (7–24 characters).')
    return re.sub(r'\s+', ' ', cleaned)


def normalize_email_address(raw: str) -> str:
    email = (raw or '').strip().lower()
    if '@' not in email or '.' not in email.split('@')[-1]:
        raise ValueError('Enter a valid email address.')
    return email
