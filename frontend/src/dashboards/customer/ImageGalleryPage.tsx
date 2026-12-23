import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Images, Loader2, Maximize2, X } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { measurementApi } from '../../services/api';
import { Measurement } from '../../types';

export const ImageGalleryPage: React.FC = () => {
  const [items, setItems] = useState<Measurement[]>([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<'annotated' | 'original'>('annotated');
  const [lightbox, setLightbox] = useState<Measurement | null>(null);

  useEffect(() => {
    measurementApi
      .list()
      .then((res) => setItems(res.results))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const srcFor = (m: Measurement) =>
    mode === 'annotated'
      ? m.annotated_image_url || m.package.image_url || ''
      : m.package.image_url || m.annotated_image_url || '';

  return (
    <DashboardLayout
      title="Image Gallery"
      subtitle="Inspect original parcel captures alongside OpenCV-annotated contour overlays."
      actions={
        <div className="inline-flex rounded-xl border border-ivory-300 bg-white p-0.5">
          {(['annotated', 'original'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                mode === m ? 'bg-charcoal text-industrial' : 'text-mutedgrey-dark hover:text-charcoal'
              }`}
            >
              {m === 'annotated' ? 'CV Overlays' : 'Originals'}
            </button>
          ))}
        </div>
      }
    >
      {loading ? (
        <div className="flex h-48 items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-industrial" /></div>
      ) : items.length === 0 ? (
        <div className="rounded-3xl border border-ivory-300 bg-white p-12 text-center shadow-panel">
          <Images className="h-8 w-8 text-mutedgrey mx-auto mb-2" />
          <p className="font-bold text-charcoal">No images uploaded yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((m) => (
            <div key={m.id} className="group rounded-2xl border border-ivory-300 bg-white overflow-hidden shadow-panel">
              <div className="relative h-52 bg-charcoal-900 overflow-hidden">
                <img
                  src={srcFor(m)}
                  alt={m.package.package_name}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <button
                  type="button"
                  onClick={() => setLightbox(m)}
                  aria-label={`Zoom ${m.package.package_name}`}
                  className="absolute bottom-3 right-3 rounded-xl bg-charcoal/85 p-2 text-ivory hover:bg-industrial hover:text-charcoal transition-colors"
                >
                  <Maximize2 className="h-4 w-4" />
                </button>
              </div>
              <div className="p-4 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-bold text-sm text-charcoal">{m.package.package_name}</p>
                  <p className="num-mono text-[11px] text-mutedgrey-dark">{m.package.package_code}</p>
                </div>
                <StatusBadge status={m.processing_status} />
              </div>
            </div>
          ))}
        </div>
      )}

      {lightbox && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-charcoal/90 backdrop-blur-sm"
          onClick={() => setLightbox(null)}
        >
          <div className="relative max-w-4xl w-full rounded-3xl bg-charcoal-900 border border-white/15 overflow-hidden shadow-panel-dark" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-3 border-b border-white/10 text-ivory">
              <div>
                <p className="font-bold text-sm">{lightbox.package.package_name}</p>
                <p className="num-mono text-[11px] text-mutedgrey">{lightbox.package.package_code} · {mode}</p>
              </div>
              <div className="flex items-center gap-2">
                <Link to={`/measurements/${lightbox.id}`} className="rounded-lg bg-industrial px-3 py-1.5 text-xs font-bold text-charcoal">
                  Open 3D Result
                </Link>
                <button onClick={() => setLightbox(null)} aria-label="Close lightbox" className="text-mutedgrey hover:text-ivory">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <img src={srcFor(lightbox)} alt={lightbox.package.package_name} className="max-h-[75vh] w-full object-contain bg-black" />
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};
