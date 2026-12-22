import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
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
import { analyticsApi, extractErrorMessage } from '../../services/api';
import { AdminAnalytics } from '../../types';
import { useToast } from '../../hooks/useToast';

const PIE_COLORS = ['#F47738', '#171A1D', '#2E7D5B', '#92979C', '#C65218', '#5E6368'];

export const AdminAnalyticsPage: React.FC = () => {
  const { toast } = useToast();
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi
      .admin()
      .then(setData)
      .catch((err) => toast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <DashboardLayout variant="admin" title="System Analytics">
        <div className="flex h-64 items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-industrial" /></div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      variant="admin"
      title="System Analytics"
      subtitle="Live performance metrics computed directly from PostgreSQL measurement records."
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="rounded-3xl bg-charcoal text-ivory p-6">
          <p className="num-mono text-[11px] text-mutedgrey uppercase tracking-wider">Success Rate</p>
          <p className="num-mono text-3xl font-bold text-emerald-400 mt-1">{data.summary.success_rate_pct.toFixed(1)}%</p>
        </div>
        <div className="rounded-3xl bg-white border border-ivory-300 p-6">
          <p className="num-mono text-[11px] text-mutedgrey-dark uppercase tracking-wider">Avg Processing Time</p>
          <p className="num-mono text-3xl font-bold text-charcoal mt-1">{data.summary.avg_processing_time_ms.toFixed(0)} ms</p>
        </div>
        <div className="rounded-3xl bg-white border border-ivory-300 p-6">
          <p className="num-mono text-[11px] text-mutedgrey-dark uppercase tracking-wider">Top Package Type</p>
          <p className="font-display text-2xl font-bold text-industrial mt-2">{data.summary.most_common_package_type}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-white border border-ivory-300 p-6 shadow-panel">
          <h3 className="font-display text-base font-bold text-charcoal mb-1">Model Confidence Distribution</h3>
          <p className="text-xs text-mutedgrey-dark mb-4">Histogram of overall CV + calibration confidence scores</p>
          <ResponsiveContainer width="100%" height={270}>
            <BarChart data={data.confidence_distribution} margin={{ left: -18, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EAE4D6" />
              <XAxis dataKey="range" tick={{ fontSize: 12, fill: '#5E6368' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#5E6368' }} />
              <Tooltip contentStyle={{ backgroundColor: '#171A1D', border: 'none', borderRadius: 12, color: '#F5F2EA', fontSize: 12 }} />
              <Bar dataKey="count" name="Measurements" fill="#F47738" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-3xl bg-white border border-ivory-300 p-6 shadow-panel">
          <h3 className="font-display text-base font-bold text-charcoal mb-1">Package Type Share</h3>
          <p className="text-xs text-mutedgrey-dark mb-4">Breakdown predicted by the active local classifier</p>
          <ResponsiveContainer width="100%" height={270}>
            <PieChart>
              <Pie
                data={data.package_type_distribution}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={58}
                outerRadius={96}
                paddingAngle={3}
              >
                {data.package_type_distribution.map((_, idx) => (
                  <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#171A1D', border: 'none', borderRadius: 12, color: '#F5F2EA', fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-3 justify-center mt-2">
            {data.package_type_distribution.map((item, idx) => (
              <div key={item.name} className="inline-flex items-center gap-1.5 text-xs text-charcoal">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }} />
                {item.name} ({item.value})
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
