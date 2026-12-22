import React, { useEffect, useState } from 'react';
import { FileSpreadsheet, Loader2 } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { analyticsApi, extractErrorMessage, measurementApi } from '../../services/api';
import { CustomerAnalytics } from '../../types';
import { useToast } from '../../hooks/useToast';

const PIE_COLORS = ['#2E7D5B', '#F47738', '#171A1D', '#92979C'];

export const CustomerAnalyticsPage: React.FC = () => {
  const { toast } = useToast();
  const [data, setData] = useState<CustomerAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi
      .customer()
      .then(setData)
      .catch((err) => toast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <DashboardLayout title="Analytics">
        <div className="flex h-64 items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-industrial" /></div>
      </DashboardLayout>
    );
  }

  const s = data.summary;
  const successRate =
    s.total_packages_analyzed > 0
      ? ((s.successful_measurements / s.total_packages_analyzed) * 100).toFixed(1)
      : '0.0';

  return (
    <DashboardLayout
      title="Customer Analytics"
      subtitle="Live insights calculated directly from your persisted package measurement records."
      actions={
        <button
          type="button"
          onClick={() =>
            measurementApi
              .exportCsv(false)
              .then(() => toast('CSV exported.', 'success'))
              .catch(() => toast('CSV export failed.', 'error'))
          }
          className="inline-flex items-center gap-1.5 rounded-xl border border-ivory-300 bg-white px-3.5 py-2 text-xs font-semibold text-charcoal hover:border-industrial"
        >
          <FileSpreadsheet className="h-4 w-4 text-success" />
          Export CSV
        </button>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
        <div className="rounded-3xl bg-charcoal text-ivory p-5">
          <p className="num-mono text-[10px] uppercase text-mutedgrey">Success Rate</p>
          <p className="num-mono text-3xl font-bold text-emerald-400 mt-1">{successRate}%</p>
        </div>
        <div className="rounded-3xl bg-white border border-ivory-300 p-5 shadow-panel">
          <p className="num-mono text-[10px] uppercase text-mutedgrey-dark">Avg Volume</p>
          <p className="num-mono text-3xl font-bold text-industrial mt-1">{s.average_volume_litres.toFixed(2)} L</p>
        </div>
        <div className="rounded-3xl bg-white border border-ivory-300 p-5 shadow-panel">
          <p className="num-mono text-[10px] uppercase text-mutedgrey-dark">Avg Confidence</p>
          <p className="num-mono text-3xl font-bold text-charcoal mt-1">{s.average_confidence_pct.toFixed(1)}%</p>
        </div>
        <div className="rounded-3xl bg-white border border-ivory-300 p-5 shadow-panel">
          <p className="num-mono text-[10px] uppercase text-mutedgrey-dark">Total Analyzed</p>
          <p className="num-mono text-3xl font-bold text-charcoal mt-1">{s.total_packages_analyzed}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-white border border-ivory-300 p-6 shadow-panel">
          <h2 className="font-display text-base font-bold text-charcoal mb-1">Volume per Measurement (Litres)</h2>
          <p className="text-xs text-mutedgrey-dark mb-4">Most recent completed parcel volume estimates</p>
          <ResponsiveContainer width="100%" height={270}>
            <BarChart data={data.volume_series} margin={{ left: -16, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EAE4D6" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#5E6368' }} />
              <YAxis tick={{ fontSize: 11, fill: '#5E6368' }} />
              <Tooltip contentStyle={{ backgroundColor: '#171A1D', border: 'none', borderRadius: 12, color: '#F5F2EA', fontSize: 12 }} />
              <Bar dataKey="volume_litres" name="Volume (L)" fill="#F47738" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-3xl bg-white border border-ivory-300 p-6 shadow-panel">
          <h2 className="font-display text-base font-bold text-charcoal mb-1">Shipping Size Share</h2>
          <p className="text-xs text-mutedgrey-dark mb-4">Distribution across Small, Medium, Large, and Extra Large</p>
          <ResponsiveContainer width="100%" height={270}>
            <PieChart>
              <Pie
                data={data.category_distribution.filter((c) => c.value > 0)}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={56}
                outerRadius={95}
                paddingAngle={3}
              >
                {data.category_distribution
                  .filter((c) => c.value > 0)
                  .map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#171A1D', border: 'none', borderRadius: 12, color: '#F5F2EA', fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </DashboardLayout>
  );
};
