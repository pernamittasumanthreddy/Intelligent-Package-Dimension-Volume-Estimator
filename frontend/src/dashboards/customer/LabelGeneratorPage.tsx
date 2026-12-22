import React, { useEffect, useState } from 'react';
import { Loader2, Printer, Tag } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { BarcodeSvg } from '../../components/BarcodeSvg';
import { measurementApi } from '../../services/api';
import { Measurement } from '../../types';
import { useUnit } from '../../hooks/useUnit';
import { useLanguage } from '../../i18n/LanguageContext';
import { SHIPPING_GLOSSARY } from '../../i18n/labelTranslator';

const HANDLING_WARNINGS = [
  'Handle with care',
  'Fragile — glass inside',
  'This side up',
  'Keep dry',
  'Do not stack',
  'Heavy package',
];

export const LabelGeneratorPage: React.FC = () => {
  const { formatTriplet } = useUnit();
  const { language } = useLanguage();

  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [sender, setSender] = useState('Kestrel Fulfillment Co.\n410 Harbor Way, Dock 4');
  const [recipient, setRecipient] = useState('Northwind Retail Hub\n88 Industrial Ave, Suite 12');
  const [warnings, setWarnings] = useState<string[]>(['Handle with care', 'Keep dry']);

  useEffect(() => {
    measurementApi
      .list({ processing_status: 'completed' })
      .then((res) => {
        setMeasurements(res.results);
        if (res.results.length > 0) setSelectedId(res.results[0].id);
      })
      .finally(() => setLoading(false));
  }, []);

  const selected = measurements.find((m) => m.id === selectedId) || null;

  const toggleWarning = (w: string) => {
    setWarnings((prev) => (prev.includes(w) ? prev.filter((x) => x !== w) : [...prev, w]));
  };

  const translateWarning = (enPhrase: string) => {
    const entry = SHIPPING_GLOSSARY.find((g) => g.en === enPhrase);
    if (!entry) return enPhrase;
    return language === 'en' ? enPhrase : `${enPhrase} · ${entry[language]}`;
  };

  return (
    <DashboardLayout
      title="Printable Shipping Label Generator"
      subtitle="Generate print-ready thermal shipping labels with local SVG barcodes and multilingual handling badges."
      actions={
        <button
          type="button"
          onClick={() => window.print()}
          disabled={!selected}
          className="print:hidden inline-flex items-center gap-2 rounded-xl bg-industrial px-4 py-2 text-xs sm:text-sm font-bold text-charcoal hover:bg-industrial-hover disabled:opacity-50"
        >
          <Printer className="h-4 w-4" />
          Print Label
        </button>
      }
    >
      {loading ? (
        <div className="flex h-48 items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-industrial" /></div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Controls Panel */}
          <div className="lg:col-span-5 space-y-4 rounded-3xl border border-ivory-300 bg-white p-6 shadow-panel print:hidden">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-mutedgrey-dark mb-1">
                Measured Package
              </label>
              <select
                value={selectedId ?? ''}
                onChange={(e) => setSelectedId(Number(e.target.value))}
                className="w-full rounded-xl border border-ivory-300 bg-ivory px-3.5 py-2.5 text-sm"
              >
                {measurements.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.package.package_code} — {m.package.package_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-mutedgrey-dark mb-1">
                Ship From (Sender)
              </label>
              <textarea rows={2} value={sender} onChange={(e) => setSender(e.target.value)} className="w-full rounded-xl border border-ivory-300 bg-ivory px-3 py-2 text-sm" />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-mutedgrey-dark mb-1">
                Ship To (Recipient)
              </label>
              <textarea rows={2} value={recipient} onChange={(e) => setRecipient(e.target.value)} className="w-full rounded-xl border border-ivory-300 bg-ivory px-3 py-2 text-sm" />
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-mutedgrey-dark mb-2">
                Handling Warnings ({language.toUpperCase()})
              </p>
              <div className="flex flex-wrap gap-2">
                {HANDLING_WARNINGS.map((w) => {
                  const active = warnings.includes(w);
                  return (
                    <button
                      key={w}
                      type="button"
                      onClick={() => toggleWarning(w)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        active ? 'bg-charcoal text-industrial border-charcoal' : 'bg-ivory text-charcoal border-ivory-300 hover:border-industrial'
                      }`}
                    >
                      {w}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Printable Thermal Label Preview */}
          <div className="lg:col-span-7 flex justify-center">
            {selected ? (
              <div className="print-label w-full max-w-[460px] rounded-2xl border-2 border-charcoal bg-white p-6 shadow-panel text-charcoal space-y-4">
                <div className="flex items-start justify-between border-b-2 border-charcoal pb-3">
                  <div>
                    <p className="num-mono text-[10px] font-bold uppercase tracking-[0.2em] text-mutedgrey-dark">
                      PACKVISION AI VERIFIED
                    </p>
                    <h2 className="font-display text-xl font-bold leading-tight mt-0.5">
                      {selected.package.package_name}
                    </h2>
                  </div>
                  <div className="rounded-lg bg-charcoal px-3 py-1.5 text-center text-ivory">
                    <p className="num-mono text-[9px] uppercase tracking-wider text-mutedgrey">CLASS</p>
                    <p className="num-mono text-sm font-bold text-industrial">{selected.shipping_category || 'STD'}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs border-b border-dashed border-charcoal/40 pb-3">
                  <div>
                    <p className="num-mono text-[9px] font-bold uppercase text-mutedgrey-dark mb-1">FROM</p>
                    <p className="whitespace-pre-line font-medium leading-snug">{sender}</p>
                  </div>
                  <div>
                    <p className="num-mono text-[9px] font-bold uppercase text-mutedgrey-dark mb-1">TO</p>
                    <p className="whitespace-pre-line font-bold leading-snug">{recipient}</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-xl bg-ivory p-3 text-center text-xs border border-ivory-300">
                  <div>
                    <p className="num-mono text-[9px] text-mutedgrey-dark">DIMENSIONS</p>
                    <p className="num-mono font-bold mt-0.5">{formatTriplet(selected.length_cm, selected.width_cm, selected.height_cm)}</p>
                  </div>
                  <div>
                    <p className="num-mono text-[9px] text-mutedgrey-dark">VOLUME</p>
                    <p className="num-mono font-bold text-industrial mt-0.5">{selected.volume_litres?.toFixed(2)} L</p>
                  </div>
                  <div>
                    <p className="num-mono text-[9px] text-mutedgrey-dark">DIM WT</p>
                    <p className="num-mono font-bold mt-0.5">{selected.dim_weight_kg?.toFixed(2)} kg</p>
                  </div>
                </div>

                {warnings.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 border-b border-charcoal/20 pb-3">
                    {warnings.map((w) => (
                      <span
                        key={w}
                        className="inline-flex items-center gap-1 rounded-md border border-charcoal px-2 py-1 text-[10px] font-bold uppercase"
                      >
                        <Tag className="h-3 w-3 text-industrial" />
                        {translateWarning(w)}
                      </span>
                    ))}
                  </div>
                )}

                <div className="pt-1">
                  <BarcodeSvg value={selected.package.package_code} height={58} />
                </div>
              </div>
            ) : (
              <div className="rounded-3xl border border-ivory-300 bg-white p-10 text-center text-sm text-mutedgrey-dark">
                Measure at least one package first to generate a printable label.
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
