import { describe, expect, it } from 'vitest';
import { isPositiveDimension, isValidEmail, passwordStrengthScore, validateImageFile } from '../utils/validators';

describe('validators', () => {
  it('validates emails, dimensions, image uploads, and password strength', () => {
    expect(isValidEmail('ops@packvision.ai')).toBe(true);
    expect(isValidEmail('bad-email')).toBe(false);
    expect(isPositiveDimension('24.5')).toBe(true);
    expect(isPositiveDimension(-1)).toBe(false);
    expect(validateImageFile({ name: 'box.png', type: 'image/png', size: 2048 }).valid).toBe(true);
    expect(validateImageFile({ name: 'doc.pdf', type: 'application/pdf', size: 2048 }).valid).toBe(false);
    expect(validateImageFile({ name: 'big.jpg', type: 'image/jpeg', size: 12 * 1024 * 1024 }, 10).valid).toBe(false);
    expect(passwordStrengthScore('PackVis1!').label).toBe('strong');
    expect(passwordStrengthScore('abc').label).toBe('weak');
  });
});
