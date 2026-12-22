export interface CarrierProfile {
  name: string;
  service: string;
  divisor: number;
}

export const DEFAULT_CARRIER_PROFILES: CarrierProfile[] = [
  { name: 'Air Priority', service: 'Strict volumetric (3000)', divisor: 3000 },
  { name: 'Express Courier', service: 'Fast parcel (4000)', divisor: 4000 },
  { name: 'Standard IATA', service: 'Global courier (5000)', divisor: 5000 },
  { name: 'Economy Ground', service: 'Road freight (6000)', divisor: 6000 },
];

export interface CarrierComparisonRow {
  name: string;
  service: string;
  divisor: number;
  dimWeightKg: number;
  actualWeightKg: number;
  billableWeightKg: number;
  isDimensionalBilled: boolean;
}

export function calculateCarrierWeights(
  volumeCm3: number,
  actualWeightKg: number,
  profiles: CarrierProfile[] = DEFAULT_CARRIER_PROFILES
): CarrierComparisonRow[] {
  const safeVol = Math.max(0, volumeCm3);
  const safeActual = Math.max(0, actualWeightKg);
  return profiles.map((p) => {
    const dimWeightKg = safeVol / Math.max(1, p.divisor);
    const billableWeightKg = Math.max(safeActual, dimWeightKg);
    return {
      ...p,
      dimWeightKg: Number(dimWeightKg.toFixed(2)),
      actualWeightKg: Number(safeActual.toFixed(2)),
      billableWeightKg: Number(billableWeightKg.toFixed(2)),
      isDimensionalBilled: dimWeightKg > safeActual,
    };
  });
}
