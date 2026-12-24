import { describe, expect, it } from 'vitest';
import { convertLength, convertVolume, convertWeight } from '../utils/converters';

describe('logistics unit converters', () => {
  it('converts length units accurately', () => {
    expect(convertLength(10, 'in', 'cm')).toBeCloseTo(25.4, 4);
    expect(convertLength(1, 'm', 'mm')).toBeCloseTo(1000, 4);
    expect(convertLength(1, 'ft', 'in')).toBeCloseTo(12, 4);
  });

  it('converts volume units accurately', () => {
    expect(convertVolume(1000, 'cm3', 'l')).toBeCloseTo(1, 5);
    expect(convertVolume(1, 'm3', 'l')).toBeCloseTo(1000, 5);
    expect(convertVolume(1, 'ft3', 'l')).toBeCloseTo(28.3168, 3);
  });

  it('converts weight units accurately', () => {
    expect(convertWeight(1, 'kg', 'g')).toBeCloseTo(1000, 4);
    expect(convertWeight(1, 'kg', 'lb')).toBeCloseTo(2.20462, 3);
    expect(convertWeight(16, 'oz', 'lb')).toBeCloseTo(1, 4);
  });
});
