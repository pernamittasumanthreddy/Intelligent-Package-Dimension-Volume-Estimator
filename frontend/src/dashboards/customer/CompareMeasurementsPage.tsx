import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GitCompare, Loader2 } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { measurementApi } from '../../services/api';
import { Measurement } from '../../types';
import { useUnit } from '../../hooks/useUnit';

export const CompareMeasurementsPage: React.FC = () => {
  const { formatDim } = useUnit();
  const [items, setItems] = useState<Measurement[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    measurementApi
      .list({ processing_status: 'completed' })
      .then((res) => {
        setItems(res.results);
        setSelectedIds(res.results.slice(0, 2).map((m) => m.id));
      })
      .finally(() => setLoading(false));
  }, []);

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const selected = selectedIds
    .map((id) => items.find((m) => m.id === id))
    .filter((m): m is Measurement => Boolean(m));

  const maxVol = Math.max(0.01, ...selected.map((m) => m.volume_litres || 0));

  return (
    <DashboardLayout
      title="Compare Measurements"
      subtitle="Select up to 3 completed parcels to compare dimensions, volume, confidence, and shipping tiers side by side."
    >
      {loading ? (
        <div className="flex h-48 items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-industrial" />
        </div>
      ) : items.length < 2 ? (
        <div className="rounded-3xl border border-ivory-300 bg-white p-12 text-center shadow-panel">
          <GitCompare className="h-8 w-8 text-mutedgrey mx-auto mb-2" />
          <p className="font-bold text-charcoal">Need at least 2 completed measurements</p>
          <p className="text-sm text-mutedgrey-dark mt-1">Analyze another package to unlock side-by-side comparison.</p>
          <Link to="/dashboard/new" className="mt-4 inline-flex rounded-xl bg-industrial px-4 py-2 text-xs font-bold text-charcoal">
            New Measurement
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Selector Chips */}
          <div className="rounded-3xl border border-ivory-300 bg-white p-5 shadow-panel">
            <p className="text-xs font-bold uppercase tracking-wider text-mutedgrey-dark mb-3">
              Pick 2–3 packages ({selected.length}/3 selected)
            </p>
            <div className="flex flex-wrap gap-2">
              {items.map((m) => {
                const active = selectedIds.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggleSelect(m.id)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-charcoal text-industrial border-charcoal'
                        : 'bg-ivory text-charcoal border-ivory-300 hover:border-industrial'
                    }`}
                  >
                    {m.package.package_code} · {m.package.package_name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Side-by-Side Cards */}
          <div className={`grid grid-cols-1 gap-5 ${selected.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2'}`}>
            {selected.map((m) => {
              const pct = ((m.volume_litres || 0) / maxVol) * 100;
              return (
                <div key={m.id} className="rounded-3xl border border-ivory-300 bg-white overflow-hidden shadow-panel flex flex-col">
                  <img
                    src={m.annotated_image_url || m.package.image_url || ''}
                    alt={m.package.package_name}
                    className="h-44 w-full object-cover bg-charcoal-900"
                  />
                  <div className="p-5 space-y-4 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-charcoal">{m.package.package_name}</h3>
                        <p className="num-mono text-[11px] text-mutedgrey-dark">{m.package.package_code}</p>
                      </div>
                      {m.shipping_category && <StatusBadge status={m.shipping_category} />}
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="text-mutedgrey-dark">Relative Volume</span>
                        <span className="num-mono font-bold text-industrial">{m.volume_litres?.toFixed(2)} L</span>
                      </div>
                      <div className="h-2 rounded-full bg-ivory overflow-hidden">
                        <div className="h-full bg-industrial rounded-full transition-all" style={{ width: `${pct}%` }} />
                      </div>
                    </div>

                    <dl className="divide-y divide-ivory-200 text-xs">
                      <div className="py-1.5 flex justify-between"><dt className="text-mutedgrey-dark">Length</dt><dd className="num-mono font-semibold">{formatDim(m.length_cm)}</dd></div>
                      <div className="py-1.5 flex justify-between"><dt className="text-mutedgrey-dark">Width</dt><dd className="num-mono font-semibold">{formatDim(m.width_cm)}</dd></div>
                      <div className="py-1.5 flex justify-between"><dt className="text-mutedgrey-dark">Height</dt><dd className="num-mono font-semibold">{formatDim(m.height_cm)}</dd></div>
                      <div className="py-1.5 flex justify-between"><dt className="text-mutedgrey-dark">Girth</dt><dd className="num-mono font-semibold">{formatDim(m.girth_cm)}</dd></div>
                      <div className="py-1.5 flex justify-between"><dt className="text-mutedgrey-dark">Dim Weight</dt><dd className="num-mono font-semibold">{m.dim_weight_kg?.toFixed(2)} kg</dd></div>
                      <div className="py-1.5 flex justify-between"><dt className="text-mutedgrey-dark">Confidence</dt><dd className="num-mono font-bold text-success">{(m.confidence_score * 100).toFixed(1)}%</dd></div>
                    </dl>

                    <Link
                      to={`/measurements/${m.id}`}
                      className="block text-center rounded-xl bg-ivory py-2 text-xs font-semibold text-charcoal hover:bg-industrial transition-colors"
                    >
                      Open 3D Result →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
