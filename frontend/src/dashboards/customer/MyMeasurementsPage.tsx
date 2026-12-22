import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, FileDown, FileSpreadsheet, Loader2, PlusSquare, Search, Trash2 } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { ConfirmModal } from '../../components/ConfirmModal';
import { extractErrorMessage, measurementApi } from '../../services/api';
import { Measurement } from '../../types';
import { useToast } from '../../hooks/useToast';
import { useUnit } from '../../hooks/useUnit';

export const MyMeasurementsPage: React.FC = () => {
  const { toast } = useToast();
  const { formatTriplet } = useUnit();
  const [items, setItems] = useState<Measurement[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Measurement | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search.trim()) params.search = search.trim();
      if (category) params.shipping_category = category;
      const res = await measurementApi.list(params);
      setItems(res.results);
    } catch (err) {
      toast(extractErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [search, category]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await measurementApi.delete(deleteTarget.id);
      toast('Measurement deleted.', 'success');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast(extractErrorMessage(err), 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout
      title="My Measurements"
      subtitle="Browse, inspect, export, or manage your saved package analyses."
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => measurementApi.exportCsv(false, category).then(() => toast('CSV exported.', 'success')).catch(() => toast('CSV export failed.', 'error'))}
            className="inline-flex items-center gap-1.5 rounded-xl border border-ivory-300 bg-white px-3 py-2 text-xs font-semibold text-charcoal hover:border-industrial transition-colors"
          >
            <FileSpreadsheet className="h-4 w-4 text-success" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
          <Link
            to="/dashboard/new"
            className="inline-flex items-center gap-2 rounded-xl bg-industrial px-4 py-2 text-xs sm:text-sm font-bold text-charcoal hover:bg-industrial-hover"
          >
            <PlusSquare className="h-4 w-4" />
            New Measurement
          </Link>
        </div>
      }
    >
      {/* Filters Bar */}
      <div className="mb-6 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-mutedgrey absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by package ID, name, or type..."
            className="w-full rounded-xl border border-ivory-300 bg-white pl-10 pr-4 py-2.5 text-sm focus:border-industrial focus:outline-none"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm focus:border-industrial focus:outline-none"
        >
          <option value="">All Categories</option>
          <option value="Small">Small</option>
          <option value="Medium">Medium</option>
          <option value="Large">Large</option>
          <option value="Extra Large">Extra Large</option>
        </select>
      </div>

      {loading ? (
        <div className="flex h-52 items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-industrial" />
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-3xl border border-ivory-300 bg-white p-12 text-center shadow-panel">
          <p className="font-display text-lg font-bold text-charcoal">No measurements found</p>
          <p className="mt-1 text-sm text-mutedgrey-dark">Upload a package image to start building your measurement catalog.</p>
          <Link to="/dashboard/new" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-industrial px-5 py-2.5 text-sm font-bold text-charcoal">
            <PlusSquare className="h-4 w-4" />
            Measure First Package
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {items.map((m) => (
            <div
              key={m.id}
              className="group rounded-3xl border border-ivory-300 bg-white overflow-hidden shadow-panel hover:border-industrial/60 transition-all flex flex-col"
            >
              <div className="relative h-44 bg-charcoal-900 overflow-hidden">
                <img
                  src={m.annotated_image_url || m.package.image_url || ''}
                  alt={m.package.package_name}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-3 left-3 flex items-center gap-1.5">
                  <StatusBadge status={m.processing_status} />
                </div>
                {m.shipping_category && (
                  <div className="absolute top-3 right-3">
                    <StatusBadge status={m.shipping_category} />
                  </div>
                )}
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-charcoal leading-tight">{m.package.package_name}</h3>
                    <p className="num-mono text-[11px] text-mutedgrey-dark mt-0.5">{m.package.package_code}</p>
                  </div>
                  <span className="num-mono text-xs font-bold text-success">
                    {(m.confidence_score * 100).toFixed(0)}%
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-ivory p-3 text-xs">
                  <div>
                    <p className="num-mono text-[10px] text-mutedgrey-dark">DIMENSIONS</p>
                    <p className="num-mono font-semibold text-charcoal mt-0.5">
                      {m.length_cm != null ? formatTriplet(m.length_cm, m.width_cm, m.height_cm) : 'Needs scale'}
                    </p>
                  </div>
                  <div>
                    <p className="num-mono text-[10px] text-mutedgrey-dark">VOLUME</p>
                    <p className="num-mono font-bold text-industrial mt-0.5">
                      {m.volume_litres != null ? `${m.volume_litres.toFixed(2)} L` : '—'}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-ivory-200 flex items-center justify-between gap-2">
                  <Link
                    to={`/measurements/${m.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-charcoal px-3.5 py-2 text-xs font-semibold text-ivory hover:bg-industrial hover:text-charcoal transition-colors"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View 3D Result
                  </Link>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => measurementApi.downloadPdf(m.id, m.package.package_code)}
                      className="rounded-xl p-2 text-mutedgrey-dark hover:bg-ivory hover:text-industrial"
                      title="Download PDF"
                    >
                      <FileDown className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(m)}
                      className="rounded-xl p-2 text-mutedgrey-dark hover:bg-red-50 hover:text-red-600"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Measurement"
        description={`Delete ${deleteTarget?.package.package_code} (${deleteTarget?.package.package_name})? This cannot be undone.`}
        confirmLabel="Delete"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </DashboardLayout>
  );
};
