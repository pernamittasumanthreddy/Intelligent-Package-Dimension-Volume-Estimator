import { describe, expect, it } from 'vitest';
import { comparePackageMetrics } from '../utils/dimensionCompare';

describe('dimensionCompare', () => {
  it('computes exact side and volume deltas between two packages', () => {
    const a = { length: 20, width: 10, height: 10, volumeCm3: 2000 };
    const b = { length: 25, width: 10, height: 12, volumeCm3: 3000 };
    const diff = comparePackageMetrics(a, b);
    expect(diff).toEqual({
      lengthDiff: 5,
      widthDiff: 0,
      heightDiff: 2,
      volumeDiffCm3: 1000,
      volumePctChange: 50,
    });
    expect(comparePackageMetrics({ ...a, volumeCm3: 0 }, b).volumePctChange).toBeNull();
  });
});
