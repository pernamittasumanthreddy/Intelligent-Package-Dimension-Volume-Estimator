export type LengthUnit = 'mm' | 'cm' | 'm' | 'in' | 'ft';
export type VolumeUnit = 'cm3' | 'l' | 'm3' | 'in3' | 'ft3';
export type WeightUnit = 'g' | 'kg' | 'lb' | 'oz';

const LENGTH_TO_CM: Record<LengthUnit, number> = {
  mm: 0.1,
  cm: 1,
  m: 100,
  in: 2.54,
  ft: 30.48,
};

const VOLUME_TO_LITRES: Record<VolumeUnit, number> = {
  cm3: 0.001,
  l: 1,
  m3: 1000,
  in3: 0.016387064,
  ft3: 28.316846592,
};

const WEIGHT_TO_KG: Record<WeightUnit, number> = {
  g: 0.001,
  kg: 1,
  lb: 0.45359237,
  oz: 0.028349523125,
};

export function convertLength(value: number, from: LengthUnit, to: LengthUnit): number {
  return (value * LENGTH_TO_CM[from]) / LENGTH_TO_CM[to];
}

export function convertVolume(value: number, from: VolumeUnit, to: VolumeUnit): number {
  return (value * VOLUME_TO_LITRES[from]) / VOLUME_TO_LITRES[to];
}

export function convertWeight(value: number, from: WeightUnit, to: WeightUnit): number {
  return (value * WEIGHT_TO_KG[from]) / WEIGHT_TO_KG[to];
}
