import { describe, expect, it } from 'vitest';
import { BRAND_HEX, getCategoryColor, getConfidenceColor } from '../utils/colors';

describe('color helpers', () => {
  it('maps confidence scores and shipping categories to brand hex colors', () => {
    expect(getConfidenceColor(0.9)).toBe(BRAND_HEX.success);
    expect(getConfidenceColor(65)).toBe(BRAND_HEX.warning);
    expect(getConfidenceColor(0.3)).toBe(BRAND_HEX.danger);
    expect(getCategoryColor('Medium')).toBe(BRAND_HEX.industrial);
    expect(getCategoryColor('Unknown')).toBe(BRAND_HEX.muted);
  });
});
