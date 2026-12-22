import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Search } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { measurementApi } from '../../services/api';
import { Measurement } from '../../types';

export const MeasurementHistoryPage: React.FC = () => {
  const [items, setItems] = useState<Measurement[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (search.trim()) params.search = search.trim();
    if (statusFilter) params.processing_status = statusFilter;
    if (dateFrom) params.date_from = dateFrom;

    measurementApi
      .list(params)
      .then((res) => setItems(res.results))
      .finally(() => setLoading(false));
  }, [search, statusFilter, dateFrom]);

  return (
    <DashboardLayout
      title="Measurement History"
      subtitle="Complete audit log of every uploaded image and CV calibration run."
    >
      <div className="mb-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="h-4 w-4 text-mutedgrey absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by ID or name..."
            className="w-full rounded-xl border border-ivory-300 bg-white pl-10 pr-4 py-2.5 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="completed">Completed</option>
          <option value="needs_calibration">Needs Calibration</option>
          <option value="unclear_image">Unclear Image</option>
          <option value="failed">Failed</option>
        </select>
        <input
          type="date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          className="rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm"
        />
      </div>

      <div className="rounded-3xl border border-ivory-300 bg-white shadow-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-ivory text-[11px] uppercase tracking-wider text-mutedgrey-dark">
              <tr>
                <th className="px-5 py-3">Date</th>
                <th className="px-4 py-3">Package ID</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Calibration</th>
                <th className="px-4 py-3">Volume (L)</th>
                <th className="px-4 py-3">Confidence</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-200">
              {loading ? (
                <tr><td colSpan={8} className="py-12 text-center"><Loader2 className="h-6 w-6 animate-spin text-industrial mx-auto" /></td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={8} className="py-12 text-center text-mutedgrey-dark">No matching history records found.</td></tr>
              ) : (
                items.map((m) => (
                  <tr key={m.id} className="hover:bg-ivory/60">
                    <td className="px-5 py-3 num-mono text-xs text-mutedgrey-dark whitespace-nowrap">
                      {new Date(m.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-charcoal">{m.package.package_name}</p>
                      <p className="num-mono text-[11px] text-mutedgrey-dark">{m.package.package_code}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">{m.detected_package_type || '—'}</td>
                    <td className="px-4 py-3 text-xs capitalize">{m.calibration_method.replace(/_/g, ' ')}</td>
                    <td className="px-4 py-3 num-mono text-xs font-semibold text-industrial">
                      {m.volume_litres != null ? m.volume_litres.toFixed(2) : '—'}
                    </td>
                    <td className="px-4 py-3 num-mono text-xs">{(m.confidence_score * 100).toFixed(0)}%</td>
                    <td className="px-4 py-3"><StatusBadge status={m.processing_status} /></td>
                    <td className="px-5 py-3 text-right">
                      <Link to={`/measurements/${m.id}`} className="text-xs font-bold text-industrial hover:underline">
                        Open →
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
};
