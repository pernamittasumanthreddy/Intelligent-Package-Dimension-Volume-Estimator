import React, { useState } from 'react';
import { ArrowLeftRight, Ruler, Scale, Box } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import {
  convertLength,
  convertVolume,
  convertWeight,
  LengthUnit,
  VolumeUnit,
  WeightUnit,
} from '../../utils/converters';

export const UnitConverterPage: React.FC = () => {
  const [lenVal, setLenVal] = useState('40');
  const [lenFrom, setLenFrom] = useState<LengthUnit>('cm');
  const [volVal, setVolVal] = useState('24');
  const [volFrom, setVolFrom] = useState<VolumeUnit>('l');
  const [wtVal, setWtVal] = useState('5');
  const [wtFrom, setWtFrom] = useState<WeightUnit>('kg');

  const nLen = Number(lenVal) || 0;
  const nVol = Number(volVal) || 0;
  const nWt = Number(wtVal) || 0;

  return (
    <DashboardLayout
      title="Dimension, Volume & Weight Converter"
      subtitle="Instant logistics unit conversions between metric and imperial standards."
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Length */}
        <div className="rounded-3xl border border-ivory-300 bg-white p-6 shadow-panel space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-industrial">
            <Ruler className="h-4 w-4" />
            Length Converter
          </div>
          <div className="flex gap-2">
            <input
              type="number"
              value={lenVal}
              onChange={(e) => setLenVal(e.target.value)}
              className="num-mono flex-1 rounded-xl border border-ivory-300 bg-ivory px-3 py-2 text-sm"
            />
            <select
              value={lenFrom}
              onChange={(e) => setLenFrom(e.target.value as LengthUnit)}
              className="rounded-xl border border-ivory-300 bg-ivory px-3 py-2 text-sm font-semibold"
            >
              {(['mm', 'cm', 'm', 'in', 'ft'] as LengthUnit[]).map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>
          <dl className="divide-y divide-ivory-200 text-sm">
            {(['mm', 'cm', 'm', 'in', 'ft'] as LengthUnit[]).map((u) => (
              <div key={u} className="py-2 flex justify-between">
                <dt className="text-mutedgrey-dark uppercase text-xs font-semibold">{u}</dt>
                <dd className="num-mono font-bold text-charcoal">{convertLength(nLen, lenFrom, u).toFixed(u === 'mm' ? 1 : 3)}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Volume */}
        <div className="rounded-3xl border border-ivory-300 bg-white p-6 shadow-panel space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-industrial">
            <Box className="h-4 w-4" />
            Volume Converter
          </div>
          <div className="flex gap-2">
            <input
              type="number"
              value={volVal}
              onChange={(e) => setVolVal(e.target.value)}
              className="num-mono flex-1 rounded-xl border border-ivory-300 bg-ivory px-3 py-2 text-sm"
            />
            <select
              value={volFrom}
              onChange={(e) => setVolFrom(e.target.value as VolumeUnit)}
              className="rounded-xl border border-ivory-300 bg-ivory px-3 py-2 text-sm font-semibold"
            >
              {(['cm3', 'l', 'm3', 'in3', 'ft3'] as VolumeUnit[]).map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>
          <dl className="divide-y divide-ivory-200 text-sm">
            {(['cm3', 'l', 'm3', 'in3', 'ft3'] as VolumeUnit[]).map((u) => (
              <div key={u} className="py-2 flex justify-between">
                <dt className="text-mutedgrey-dark uppercase text-xs font-semibold">{u}</dt>
                <dd className="num-mono font-bold text-charcoal">{convertVolume(nVol, volFrom, u).toFixed(u === 'm3' ? 4 : 2)}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Weight */}
        <div className="rounded-3xl border border-ivory-300 bg-white p-6 shadow-panel space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-industrial">
            <Scale className="h-4 w-4" />
            Weight Converter
          </div>
          <div className="flex gap-2">
            <input
              type="number"
              value={wtVal}
              onChange={(e) => setWtVal(e.target.value)}
              className="num-mono flex-1 rounded-xl border border-ivory-300 bg-ivory px-3 py-2 text-sm"
            />
            <select
              value={wtFrom}
              onChange={(e) => setWtFrom(e.target.value as WeightUnit)}
              className="rounded-xl border border-ivory-300 bg-ivory px-3 py-2 text-sm font-semibold"
            >
              {(['g', 'kg', 'lb', 'oz'] as WeightUnit[]).map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>
          <dl className="divide-y divide-ivory-200 text-sm">
            {(['g', 'kg', 'lb', 'oz'] as WeightUnit[]).map((u) => (
              <div key={u} className="py-2 flex justify-between">
                <dt className="text-mutedgrey-dark uppercase text-xs font-semibold">{u}</dt>
                <dd className="num-mono font-bold text-charcoal">{convertWeight(nWt, wtFrom, u).toFixed(u === 'g' ? 1 : 3)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="mt-5 rounded-2xl bg-charcoal text-ivory p-4 flex items-center gap-2.5 text-xs">
        <ArrowLeftRight className="h-4 w-4 text-industrial shrink-0" />
        <span>All conversions use exact ISO metric definitions (1 in = 2.54 cm, 1 ft = 30.48 cm, 1 lb = 0.45359237 kg).</span>
      </div>
    </DashboardLayout>
  );
};
