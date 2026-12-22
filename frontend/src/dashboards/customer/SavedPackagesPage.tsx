import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Eye, Loader2 } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { measurementApi } from '../../services/api';
import { Measurement } from '../../types';
import { useUnit } from '../../hooks/useUnit';

export const SavedPackagesPage: React.FC = () => {
  const { formatTriplet } = useUnit();
  const [items, setItems] = useState<Measurement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    measurementApi
      .list({ is_saved: true })
      .then((res) => setItems(res.results))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout title="Saved Packages" subtitle="Bookmarked parcel records ready for quick reference and re-labeling.">
      {loading ? (
        <div className="flex h-48 items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-industrial" /></div>
      ) : items.length === 0 ? (
        <div className="rounded-3xl border border-ivory-300 bg-white p-12 text-center shadow-panel">
          <Bookmark className="h-8 w-8 text-mutedgrey mx-auto mb-2" />
          <p className="font-bold text-charcoal">No saved packages yet</p>
          <p className="text-sm text-mutedgrey-dark mt-1">Click Save on any measurement result page to pin it here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {items.map((m) => (
            <div key={m.id} className="rounded-3xl border border-ivory-300 bg-white overflow-hidden shadow-panel">
              <img
                src={m.annotated_image_url || m.package.image_url || ''}
                alt={m.package.package_name}
                className="h-40 w-full object-cover bg-charcoal-900"
              />
              <div className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-charcoal">{m.package.package_name}</h3>
                    <p className="num-mono text-[11px] text-mutedgrey-dark">{m.package.package_code}</p>
                  </div>
                  {m.shipping_category && <StatusBadge status={m.shipping_category} />}
                </div>
                <p className="num-mono text-xs text-charcoal">
                  {formatTriplet(m.length_cm, m.width_cm, m.height_cm)} ·{' '}
                  <span className="text-industrial font-bold">{m.volume_litres != null ? `${m.volume_litres.toFixed(2)} L` : '—'}</span>
                </p>
                <Link
                  to={`/measurements/${m.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-charcoal px-3.5 py-2 text-xs font-semibold text-ivory hover:bg-industrial hover:text-charcoal"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Inspect 3D
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};
