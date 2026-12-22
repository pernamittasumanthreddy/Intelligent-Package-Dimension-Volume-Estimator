import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, FileSpreadsheet, Loader2, Search, Trash2 } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { ConfirmModal } from '../../components/ConfirmModal';
import { adminApi, extractErrorMessage, measurementApi } from '../../services/api';
import { Measurement } from '../../types';
import { useToast } from '../../hooks/useToast';
import { useUnit } from '../../hooks/useUnit';

export const AdminMeasurementsPage: React.FC = () => {
  const { toast } = useToast();
  const { formatTriplet } = useUnit();
  const [items, setItems] = useState<Measurement[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Measurement | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search.trim()) params.search = search.trim();
      if (category) params.shipping_category = category;
      if (dateFrom) params.date_from = dateFrom;
      const res = await adminApi.measurements(params);
      setItems(res.results);
    } catch (err) {
      toast(extractErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [search, category, dateFrom]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await measurementApi.delete(deleteTarget.id);
      toast('Record removed.', 'success');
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
      variant="admin"
      title="Measurement Management"
      subtitle="Inspect all customer package images, results, and remove invalid records."
      actions={
        <button
          type="button"
          onClick={() => measurementApi.exportCsv(true, category).then(() => toast('Admin CSV exported.', 'success')).catch(() => toast('CSV export failed.', 'error'))}
          className="inline-flex items-center gap-1.5 rounded-xl border border-ivory-300 bg-white px-3.5 py-2 text-xs font-semibold text-charcoal hover:border-industrial transition-colors"
        >
          <FileSpreadsheet className="h-4 w-4 text-success" />
          Export All CSV
        </button>
      }
    >
      <div className="mb-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="h-4 w-4 text-mutedgrey absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by package ID or customer email..."
            className="w-full rounded-xl border border-ivory-300 bg-white pl-10 pr-4 py-2.5 text-sm"
          />
        </div>
        <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm">
          <option value="">All Shipping Categories</option>
          <option value="Small">Small</option>
          <option value="Medium">Medium</option>
          <option value="Large">Large</option>
          <option value="Extra Large">Extra Large</option>
        </select>
        <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm" />
      </div>

      <div className="rounded-3xl border border-ivory-300 bg-white shadow-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-ivory text-[11px] uppercase tracking-wider text-mutedgrey-dark">
              <tr>
                <th className="px-5 py-3">Package</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Dimensions (cm)</th>
                <th className="px-4 py-3">Volume</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-200">
              {loading ? (
                <tr><td colSpan={7} className="py-12 text-center"><Loader2 className="h-6 w-6 animate-spin text-industrial mx-auto" /></td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={7} className="py-12 text-center text-mutedgrey-dark">No measurements found.</td></tr>
              ) : (
                items.map((m) => (
                  <tr key={m.id} className="hover:bg-ivory/60">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={m.annotated_image_url || m.package.image_url || ''}
                          alt={m.package.package_name}
                          className="h-10 w-12 rounded-lg object-cover bg-charcoal-900 shrink-0"
                        />
                        <div>
                          <p className="font-semibold text-charcoal">{m.package.package_name}</p>
                          <p className="num-mono text-[11px] text-mutedgrey-dark">{m.package.package_code}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-mutedgrey-dark">{m.package.owner_email}</td>
                    <td className="px-4 py-3 num-mono text-xs">
                      {m.length_cm != null ? formatTriplet(m.length_cm, m.width_cm, m.height_cm) : '—'}
                    </td>
                    <td className="px-4 py-3 num-mono text-xs font-semibold text-industrial">
                      {m.volume_litres != null ? `${m.volume_litres.toFixed(2)} L` : '—'}
                    </td>
                    <td className="px-4 py-3">{m.shipping_category ? <StatusBadge status={m.shipping_category} /> : '—'}</td>
                    <td className="px-4 py-3"><StatusBadge status={m.processing_status} /></td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link to={`/measurements/${m.id}`} className="rounded-lg border border-ivory-300 p-2 text-charcoal hover:border-industrial" title="Inspect">
                          <Eye className="h-3.5 w-3.5" />
                        </Link>
                        <button onClick={() => setDeleteTarget(m)} className="rounded-lg border border-red-200 bg-red-50 p-2 text-red-600 hover:bg-red-100" title="Delete">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Measurement Record"
        description={`Remove ${deleteTarget?.package.package_code} uploaded by ${deleteTarget?.package.owner_email}?`}
        confirmLabel="Delete Record"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </DashboardLayout>
  );
};
