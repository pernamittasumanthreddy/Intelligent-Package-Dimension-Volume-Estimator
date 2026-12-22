import React, { useEffect, useState } from 'react';
import { Loader2, Save, Sliders } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { adminApi, extractErrorMessage } from '../../services/api';
import { ShippingThreshold } from '../../types';
import { useToast } from '../../hooks/useToast';

export const AdminShippingRulesPage: React.FC = () => {
  const { toast } = useToast();
  const [rules, setRules] = useState<ShippingThreshold[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      setRules(await adminApi.shippingRules());
    } catch (err) {
      toast(extractErrorMessage(err, 'Could not load shipping rules.'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateField = (idx: number, field: keyof ShippingThreshold, value: string | number) => {
    setRules((prev) =>
      prev.map((rule, i) => (i === idx ? { ...rule, [field]: value } : rule))
    );
  };

  const handleSave = async (rule: ShippingThreshold) => {
    if (!rule.id) return;
    setSavingId(rule.id);
    try {
      const updated = await adminApi.updateShippingRule(rule.id, {
        max_length_cm: Number(rule.max_length_cm),
        max_volume_litres: Number(rule.max_volume_litres),
        max_length_plus_girth_cm: Number(rule.max_length_plus_girth_cm),
        volumetric_divisor: Number(rule.volumetric_divisor || 5000),
        base_rate: Number(rule.base_rate || 0),
        per_kg_rate: Number(rule.per_kg_rate || 0),
        handling_fee: Number(rule.handling_fee || 0),
        dimensional_size: rule.dimensional_size,
        suggested_packaging_class: rule.suggested_packaging_class,
        description: rule.description,
      });
      setRules((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      toast(`Updated "${updated.category}" threshold rules.`, 'success');
    } catch (err) {
      toast(extractErrorMessage(err, 'Failed to save rule.'), 'error');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <DashboardLayout
      variant="admin"
      title="Shipping Rules Editor"
      subtitle="Live database-backed thresholds immediately applied by the shipping classifier."
    >
      {loading ? (
        <div className="flex h-48 items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-industrial" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {rules.map((rule, idx) => (
            <div key={rule.id ?? rule.category} className="rounded-3xl border border-ivory-300 bg-white p-6 shadow-panel space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Sliders className="h-5 w-5 text-industrial" />
                  <h3 className="font-display text-xl font-bold text-charcoal">{rule.category}</h3>
                </div>
                <StatusBadge status={rule.category} />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-mutedgrey-dark mb-1">
                    Max Edge (cm)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={rule.max_length_cm}
                    onChange={(e) => updateField(idx, 'max_length_cm', Number(e.target.value))}
                    className="num-mono w-full rounded-xl border border-ivory-300 bg-ivory px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-mutedgrey-dark mb-1">
                    Max Volume (L)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={rule.max_volume_litres}
                    onChange={(e) => updateField(idx, 'max_volume_litres', Number(e.target.value))}
                    className="num-mono w-full rounded-xl border border-ivory-300 bg-ivory px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-mutedgrey-dark mb-1">
                    L + Girth (cm)
                  </label>
                  <input
                    type="number"
                    step="1"
                    value={rule.max_length_plus_girth_cm}
                    onChange={(e) => updateField(idx, 'max_length_plus_girth_cm', Number(e.target.value))}
                    className="num-mono w-full rounded-xl border border-ivory-300 bg-ivory px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-mutedgrey-dark mb-1">
                    Dimensional Size Label
                  </label>
                  <input
                    type="text"
                    value={rule.dimensional_size}
                    onChange={(e) => updateField(idx, 'dimensional_size', e.target.value)}
                    className="w-full rounded-xl border border-ivory-300 bg-ivory px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-mutedgrey-dark mb-1">
                    Packaging Class
                  </label>
                  <input
                    type="text"
                    value={rule.suggested_packaging_class}
                    onChange={(e) => updateField(idx, 'suggested_packaging_class', e.target.value)}
                    className="w-full rounded-xl border border-ivory-300 bg-ivory px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-mutedgrey-dark mb-1">Divisor</label>
                  <input type="number" step="100" value={rule.volumetric_divisor ?? 5000} onChange={(e) => updateField(idx, 'volumetric_divisor', Number(e.target.value))} className="num-mono w-full rounded-xl border border-ivory-300 bg-ivory px-2.5 py-2 text-xs" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-mutedgrey-dark mb-1">Base ($)</label>
                  <input type="number" step="0.5" value={rule.base_rate ?? 5} onChange={(e) => updateField(idx, 'base_rate', Number(e.target.value))} className="num-mono w-full rounded-xl border border-ivory-300 bg-ivory px-2.5 py-2 text-xs" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-mutedgrey-dark mb-1">Per kg ($)</label>
                  <input type="number" step="0.1" value={rule.per_kg_rate ?? 2} onChange={(e) => updateField(idx, 'per_kg_rate', Number(e.target.value))} className="num-mono w-full rounded-xl border border-ivory-300 bg-ivory px-2.5 py-2 text-xs" />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-mutedgrey-dark mb-1">Handling ($)</label>
                  <input type="number" step="0.5" value={rule.handling_fee ?? 0} onChange={(e) => updateField(idx, 'handling_fee', Number(e.target.value))} className="num-mono w-full rounded-xl border border-ivory-300 bg-ivory px-2.5 py-2 text-xs" />
                </div>
              </div>

              <textarea
                rows={2}
                value={rule.description}
                onChange={(e) => updateField(idx, 'description', e.target.value)}
                className="w-full rounded-xl border border-ivory-300 bg-ivory px-3 py-2 text-xs text-charcoal"
              />

              <button
                type="button"
                disabled={savingId === rule.id}
                onClick={() => handleSave(rule)}
                className="inline-flex items-center gap-2 rounded-xl bg-industrial px-4 py-2 text-xs font-bold text-charcoal hover:bg-industrial-hover transition-colors disabled:opacity-60"
              >
                {savingId === rule.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                Save {rule.category} Rule
              </button>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};
