import { describe, expect, it } from 'vitest';
import { computeSpaceDiagonalCm, computeSurfaceAreaCm2, normalizeBoxScale } from '../utils/boxGeometry';

describe('boxGeometry', () => {
  it('normalizes 3D proportions and computes surface area and diagonal', () => {
    const dims = { length: 40, width: 20, height: 10 };
    const scaled = normalizeBoxScale(dims, 2.0);
    expect(scaled).toEqual({ length: 2, width: 1, height: 0.5 });
    expect(computeSurfaceAreaCm2(dims)).toBe(2800);
    expect(computeSpaceDiagonalCm({ length: 3, width: 4, height: 12 })).toBe(13);
  });
});
