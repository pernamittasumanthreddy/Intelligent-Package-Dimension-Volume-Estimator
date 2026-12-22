import React, { useEffect, useState } from 'react';
import { Calculator, Loader2, Tag } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { measurementApi } from '../../services/api';
import { ShippingThreshold } from '../../types';

export const ShippingCategoriesPage: React.FC = () => {
  const [rules, setRules] = useState<ShippingThreshold[]>([]);
  const [loading, setLoading] = useState(true);
  const [dims, setDims] = useState({ l: '32', w: '24', h: '18', wt: '2.5' });
  const [costEst, setCostEst] = useState<{ indicative_cost: number; billable_weight_kg: number; disclaimer: string } | null>(null);
  const [estimating, setEstimating] = useState(false);

  const handleEstimateCost = async () => {
    setEstimating(true);
    try {
      const res = await measurementApi.estimateCost({
        length_cm: Math.max(0.5, Number(dims.l) || 0),
        width_cm: Math.max(0.5, Number(dims.w) || 0),
        height_cm: Math.max(0.5, Number(dims.h) || 0),
        actual_weight_kg: Math.max(0, Number(dims.wt) || 0),
      });
      setCostEst(res);
    } finally {
      setEstimating(false);
    }
  };

  useEffect(() => {
    measurementApi
      .thresholds()
      .then(setRules)
      .finally(() => setLoading(false));
  }, []);

  const l = Math.max(0, Number(dims.l) || 0);
  const w = Math.max(0, Number(dims.w) || 0);
  const h = Math.max(0, Number(dims.h) || 0);
  const volCm3 = l * w * h;
  const volL = volCm3 / 1000;
  const sorted = [l, w, h].sort((a, b) => b - a);
  const lpg = sorted[0] + 2 * (sorted[1] + sorted[2]);
  const matched =
    rules.find(
      (r) =>
        sorted[0] <= r.max_length_cm &&
        volL <= r.max_volume_litres &&
        lpg <= r.max_length_plus_girth_cm
    ) || rules[rules.length - 1];

  return (
    <DashboardLayout
      title="Shipping Categories"
      subtitle="Configurable dimension and volume thresholds used by the classifier."
    >
      {loading ? (
        <div className="flex h-48 items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-industrial" /></div>
      ) : (
        <div className="space-y-6">
          {/* Interactive Rule Simulator */}
          <div className="rounded-3xl bg-charcoal text-ivory p-6 shadow-panel-dark">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-industrial mb-4">
              <Calculator className="h-4 w-4" />
              Interactive Threshold Simulator
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-end">
              <div className="md:col-span-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { key: 'l', label: 'Length (cm)' },
                  { key: 'w', label: 'Width (cm)' },
                  { key: 'h', label: 'Height (cm)' },
                  { key: 'wt', label: 'Weight (kg)' },
                ].map((f) => (
                  <div key={f.key}>
                    <label className="block text-[11px] uppercase tracking-wider text-mutedgrey mb-1">{f.label}</label>
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      value={dims[f.key as keyof typeof dims]}
                      onChange={(e) => setDims({ ...dims, [f.key]: e.target.value })}
                      className="num-mono w-full rounded-xl border border-white/15 bg-charcoal-900 px-3 py-2.5 text-sm text-ivory focus:border-industrial focus:outline-none"
                    />
                  </div>
                ))}
              </div>
              <div className="md:col-span-6 flex flex-col gap-3">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="rounded-2xl bg-white/5 p-3">
                    <p className="num-mono text-[10px] text-mutedgrey">VOLUME</p>
                    <p className="num-mono text-lg font-bold text-industrial">{volL.toFixed(2)} L</p>
                  </div>
                  <div className="rounded-2xl bg-white/5 p-3">
                    <p className="num-mono text-[10px] text-mutedgrey">L + GIRTH</p>
                    <p className="num-mono text-lg font-bold text-ivory">{lpg.toFixed(0)} cm</p>
                  </div>
                  <div className="rounded-2xl bg-white/5 p-3 flex flex-col items-center justify-center">
                    <p className="num-mono text-[10px] text-mutedgrey mb-1">RESULT</p>
                    {matched && <StatusBadge status={matched.category} />}
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={estimating}
                    onClick={handleEstimateCost}
                    className="rounded-xl bg-industrial px-4 py-2 text-xs font-bold text-charcoal hover:bg-industrial-hover disabled:opacity-60"
                  >
                    {estimating ? 'Calculating...' : 'Estimate Indicative Cost'}
                  </button>
                  {costEst && (
                    <span className="num-mono text-sm font-bold text-emerald-300">
                      ~${costEst.indicative_cost.toFixed(2)} ({costEst.billable_weight_kg.toFixed(2)} kg billable)
                    </span>
                  )}
                </div>
                {costEst && <p className="text-[10px] text-mutedgrey">{costEst.disclaimer}</p>}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {rules.map((rule) => (
              <div key={rule.category} className="rounded-3xl border border-ivory-300 bg-white p-6 shadow-panel">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <Tag className="h-5 w-5 text-industrial" />
                    <h3 className="font-display text-xl font-bold text-charcoal">{rule.category}</h3>
                  </div>
                  <StatusBadge status={rule.category} />
                </div>
                <p className="text-sm text-mutedgrey-dark leading-relaxed mb-4">{rule.description}</p>
                <dl className="grid grid-cols-3 gap-2 rounded-2xl bg-ivory p-3 text-center text-xs">
                  <div>
                    <dt className="num-mono text-[10px] text-mutedgrey-dark">MAX EDGE</dt>
                    <dd className="num-mono font-bold text-charcoal mt-0.5">
                      {rule.max_length_cm >= 9000 ? 'Unlimited' : `${rule.max_length_cm} cm`}
                    </dd>
                  </div>
                  <div>
                    <dt className="num-mono text-[10px] text-mutedgrey-dark">MAX VOL</dt>
                    <dd className="num-mono font-bold text-industrial mt-0.5">
                      {rule.max_volume_litres >= 90000 ? 'Unlimited' : `${rule.max_volume_litres} L`}
                    </dd>
                  </div>
                  <div>
                    <dt className="num-mono text-[10px] text-mutedgrey-dark">L + GIRTH</dt>
                    <dd className="num-mono font-bold text-charcoal mt-0.5">
                      {rule.max_length_plus_girth_cm >= 9000 ? 'Unlimited' : `${rule.max_length_plus_girth_cm} cm`}
                    </dd>
                  </div>
                </dl>
                <p className="mt-3 text-xs text-mutedgrey-dark">
                  Suggested packaging: <span className="font-semibold text-charcoal">{rule.suggested_packaging_class}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
