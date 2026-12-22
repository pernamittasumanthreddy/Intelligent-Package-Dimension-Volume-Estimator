import { describe, expect, it } from 'vitest';
import { calculateCarrierWeights } from '../services/carrierCalc';

describe('calculateCarrierWeights', () => {
  it('computes accurate volumetric and billable weights across divisors', () => {
    const rows = calculateCarrierWeights(30000, 4.0);
    const air = rows.find((r) => r.divisor === 3000)!;
    const iata = rows.find((r) => r.divisor === 5000)!;
    const ground = rows.find((r) => r.divisor === 6000)!;

    expect(air.dimWeightKg).toBe(10);
    expect(air.billableWeightKg).toBe(10);
    expect(air.isDimensionalBilled).toBe(true);

    expect(iata.dimWeightKg).toBe(6);
    expect(iata.billableWeightKg).toBe(6);

    expect(ground.dimWeightKg).toBe(5);
    expect(ground.billableWeightKg).toBe(5);
  });

  it('uses actual weight when heavier than volumetric weight', () => {
    const rows = calculateCarrierWeights(10000, 12.5);
    const iata = rows.find((r) => r.divisor === 5000)!;
    expect(iata.dimWeightKg).toBe(2);
    expect(iata.billableWeightKg).toBe(12.5);
    expect(iata.isDimensionalBilled).toBe(false);
  });
});
