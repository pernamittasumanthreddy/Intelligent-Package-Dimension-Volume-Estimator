const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);

export function isValidEmail(email: string): boolean {
  return EMAIL_RE.test(email.trim());
}

export function isPositiveDimension(value: string | number): boolean {
  const num = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(num) && num > 0 && num <= 1000;
}

export function validateImageFile(
  file: Pick<File, 'type' | 'size' | 'name'>,
  maxMb = 10,
): { valid: boolean; error: string | null } {
  if (!ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
    return { valid: false, error: 'Only JPG, JPEG, PNG, and WEBP images are supported.' };
  }
  const maxBytes = maxMb * 1024 * 1024;
  if (file.size <= 0) {
    return { valid: false, error: 'The selected image file is empty.' };
  }
  if (file.size > maxBytes) {
    return { valid: false, error: `Image exceeds the ${maxMb} MB upload limit.` };
  }
  return { valid: true, error: null };
}

export function passwordStrengthScore(password: string): { score: number; label: 'weak' | 'medium' | 'strong' } {
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  if (score <= 2) return { score, label: 'weak' };
  if (score <= 4) return { score, label: 'medium' };
  return { score, label: 'strong' };
}
