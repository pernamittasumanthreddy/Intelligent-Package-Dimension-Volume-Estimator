"""Safe upload filename sanitizer preventing path traversal and double extensions."""
import os
import re
import uuid


SAFE_CHARS = re.compile(r'[^a-zA-Z0-9._-]+')
DANGEROUS_EXTS = {'.php', '.sh', '.exe', '.bat', '.cmd', '.js', '.py', '.html', '.svg'}


def sanitize_upload_filename(raw_name: str, allowed_extensions=('.jpg', '.jpeg', '.png', '.webp')) -> str:
    """Strip directory traversal, reject dangerous double extensions, and normalize basename."""
    base = os.path.basename((raw_name or 'upload.jpg').replace('\\', '/')).strip()
    cleaned = SAFE_CHARS.sub('_', base).strip('._') or 'upload.jpg'
    parts = cleaned.split('.')
    if len(parts) > 2:
        for seg in parts[1:-1]:
            if f'.{seg.lower()}' in DANGEROUS_EXTS:
                raise ValueError('Filename contains a disallowed embedded extension.')
    ext = os.path.splitext(cleaned)[1].lower()
    if ext not in allowed_extensions:
        raise ValueError(f'Unsupported extension "{ext}".')
    stem = parts[0][:40] or 'pkg'
    return f'{stem}_{uuid.uuid4().hex[:8]}{ext}'
