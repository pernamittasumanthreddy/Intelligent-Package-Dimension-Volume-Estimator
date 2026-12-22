import React, { useMemo, useState } from 'react';
import { Calculator, Scale } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { calculateCarrierWeights, DEFAULT_CARRIER_PROFILES } from '../../services/carrierCalc';

export const CarrierComparisonPage: React.FC = () => {
  const [dims, setDims] = useState({ l: '42', w: '32', h: '26' });
  const [actualWeight, setActualWeight] = useState('3.2');
  const [customDivisor, setCustomDivisor] = useState('4500');

  const l = Math.max(0, Number(dims.l) || 0);
  const w = Math.max(0, Number(dims.w) || 0);
  const h = Math.max(0, Number(dims.h) || 0);
  const actualKg = Math.max(0, Number(actualWeight) || 0);
  const volumeCm3 = l * w * h;
  const volumeLitres = volumeCm3 / 1000;

  const rows = useMemo(() => {
    const profiles = [...DEFAULT_CARRIER_PROFILES];
    const customNum = Number(customDivisor);
    if (customNum >= 500) {
      profiles.push({ name: 'Custom Divisor', service: `User profile (${customNum})`, divisor: customNum });
    }
    return calculateCarrierWeights(volumeCm3, actualKg, profiles);
  }, [volumeCm3, actualKg, customDivisor]);

  const lowest = rows.reduce((best, r) => (r.billableWeightKg < best.billableWeightKg ? r : best), rows[0]);

  return (
    <DashboardLayout
      title="Carrier Volumetric Weight Comparison"
      subtitle="Compare actual vs. dimensional billable weight across standard shipping divisors."
    >
      <div className="space-y-6">
        {/* Inputs */}
        <div className="rounded-3xl bg-charcoal text-ivory p-6 shadow-panel-dark">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-industrial mb-4">
            <Calculator className="h-4 w-4" />
            Package Inputs
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { key: 'l', label: 'Length (cm)', val: dims.l, set: (v: string) => setDims({ ...dims, l: v }) },
              { key: 'w', label: 'Width (cm)', val: dims.w, set: (v: string) => setDims({ ...dims, w: v }) },
              { key: 'h', label: 'Height (cm)', val: dims.h, set: (v: string) => setDims({ ...dims, h: v }) },
              { key: 'wt', label: 'Actual Weight (kg)', val: actualWeight, set: setActualWeight },
              { key: 'div', label: 'Custom Divisor', val: customDivisor, set: setCustomDivisor },
            ].map((f) => (
              <div key={f.key}>
                <label className="block text-[10px] uppercase tracking-wider text-mutedgrey mb-1">{f.label}</label>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={f.val}
                  onChange={(e) => f.set(e.target.value)}
                  className="num-mono w-full rounded-xl border border-white/15 bg-charcoal-900 px-3 py-2.5 text-sm text-ivory focus:border-industrial focus:outline-none"
                />
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs">
            <span className="num-mono text-ivory/80">
              VOLUME: <strong className="text-industrial">{volumeCm3.toLocaleString()} cm³</strong> ({volumeLitres.toFixed(2)} L)
            </span>
            {lowest && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-emerald-300 font-semibold">
                <Scale className="h-3.5 w-3.5" />
                Lowest billable weight: {lowest.name} ({lowest.billableWeightKg.toFixed(2)} kg)
              </span>
            )}
          </div>
        </div>

        {/* Comparison Chart */}
        <div className="rounded-3xl bg-white border border-ivory-300 p-6 shadow-panel">
          <h2 className="font-display text-base font-bold text-charcoal mb-1">Dimensional vs. Billable Weight (kg)</h2>
          <p className="text-xs text-mutedgrey-dark mb-4">Billable weight equals the higher of actual weight or volumetric weight.</p>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={rows} margin={{ left: -12, right: 12 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EAE4D6" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#5E6368' }} />
              <YAxis tick={{ fontSize: 11, fill: '#5E6368' }} />
              <Tooltip contentStyle={{ backgroundColor: '#171A1D', border: 'none', borderRadius: 12, color: '#F5F2EA', fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="dimWeightKg" name="Volumetric (kg)" fill="#F47738" radius={[8, 8, 0, 0]} />
              <Bar dataKey="billableWeightKg" name="Billable (kg)" fill="#171A1D" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Detail Table */}
        <div className="rounded-3xl bg-white border border-ivory-300 shadow-panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-ivory text-[11px] uppercase tracking-wider text-mutedgrey-dark">
                <tr>
                  <th className="px-5 py-3">Carrier Profile</th>
                  <th className="px-4 py-3">Divisor (cm³/kg)</th>
                  <th className="px-4 py-3">Actual Weight</th>
                  <th className="px-4 py-3">Volumetric Weight</th>
                  <th className="px-4 py-3">Billable Weight</th>
                  <th className="px-5 py-3">Billing Basis</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-200">
                {rows.map((r) => (
                  <tr key={r.name} className="hover:bg-ivory/60">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-charcoal">{r.name}</p>
                      <p className="text-xs text-mutedgrey-dark">{r.service}</p>
                    </td>
                    <td className="px-4 py-3.5 num-mono text-xs">{r.divisor}</td>
                    <td className="px-4 py-3.5 num-mono text-xs">{r.actualWeightKg.toFixed(2)} kg</td>
                    <td className="px-4 py-3.5 num-mono text-xs text-industrial font-semibold">{r.dimWeightKg.toFixed(2)} kg</td>
                    <td className="px-4 py-3.5 num-mono text-xs font-bold text-charcoal">{r.billableWeightKg.toFixed(2)} kg</td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          r.isDimensionalBilled
                            ? 'bg-industrial-soft text-industrial-deep'
                            : 'bg-success-soft text-success'
                        }`}
                      >
                        {r.isDimensionalBilled ? 'Volumetric' : 'Actual Weight'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
