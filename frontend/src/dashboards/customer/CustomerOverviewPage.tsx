import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Box,
  CheckCircle2,
  Loader2,
  Package,
  PlusSquare,
  Scale,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { AnimatedCounter } from '../../components/AnimatedCounter';
import { StatusBadge } from '../../components/StatusBadge';
import { analyticsApi, extractErrorMessage } from '../../services/api';
import { CustomerAnalytics } from '../../types';
import { useToast } from '../../hooks/useToast';
import { useAuth } from '../../hooks/useAuth';

const BAR_COLORS = ['#2E7D5B', '#F47738', '#171A1D', '#92979C'];

export const CustomerOverviewPage: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [data, setData] = useState<CustomerAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi
      .customer()
      .then(setData)
      .catch((err) => toast(extractErrorMessage(err, 'Unable to load dashboard analytics.'), 'error'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout title="Overview">
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-industrial" />
        </div>
      </DashboardLayout>
    );
  }

  const s = data?.summary || {
    total_packages_analyzed: 0,
    successful_measurements: 0,
    average_volume_litres: 0,
    average_confidence_pct: 0,
    small_packages: 0,
    medium_packages: 0,
    large_packages: 0,
    extra_large_packages: 0,
  };

  const kpis = [
    { label: 'Total Analyzed', value: s.total_packages_analyzed, suffix: '', icon: Box, accent: 'text-charcoal' },
    { label: 'Successful', value: s.successful_measurements, suffix: '', icon: CheckCircle2, accent: 'text-success' },
    { label: 'Avg Volume', value: s.average_volume_litres, decimals: 2, suffix: ' L', icon: Scale, accent: 'text-industrial' },
    { label: 'Small Parcels', value: s.small_packages, suffix: '', icon: Package, accent: 'text-success' },
    { label: 'Medium Parcels', value: s.medium_packages, suffix: '', icon: Package, accent: 'text-industrial' },
    { label: 'Large Parcels', value: s.large_packages, suffix: '', icon: Package, accent: 'text-charcoal' },
  ];

  return (
    <DashboardLayout
      title={`Welcome back, ${user?.full_name?.split(' ')[0] || 'Operator'}`}
      subtitle="Live database summary of your calibrated package measurements."
      actions={
        <Link
          to="/dashboard/new"
          className="inline-flex items-center gap-2 rounded-xl bg-industrial px-4 py-2 text-xs sm:text-sm font-bold text-charcoal hover:bg-industrial-hover transition-colors shadow-industrial"
        >
          <PlusSquare className="h-4 w-4" />
          New Measurement
        </Link>
      }
    >
      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              className="rounded-2xl border border-ivory-300 bg-white p-4 shadow-panel hover:border-industrial/50 transition-colors"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-mutedgrey-dark">{k.label}</span>
                <Icon className={`h-4 w-4 ${k.accent}`} />
              </div>
              <p className={`text-2xl font-bold ${k.accent}`}>
                <AnimatedCounter value={k.value} decimals={k.decimals || 0} suffix={k.suffix} />
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        <div className="lg:col-span-7 rounded-3xl border border-ivory-300 bg-white p-6 shadow-panel">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display text-base font-bold text-charcoal">Package Volume Trend</h2>
              <p className="text-xs text-mutedgrey-dark">Estimated volume (litres) across recent completed analyses</p>
            </div>
            <span className="num-mono text-xs text-industrial font-semibold">
              AVG CONF {s.average_confidence_pct.toFixed(1)}%
            </span>
          </div>
          {data && data.volume_series.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={data.volume_series} margin={{ top: 6, right: 10, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="volFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F47738" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#F47738" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAE4D6" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#5E6368' }} />
                <YAxis tick={{ fontSize: 11, fill: '#5E6368' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#171A1D',
                    border: 'none',
                    borderRadius: '12px',
                    color: '#F5F2EA',
                    fontSize: '12px',
                  }}
                />
                <Area type="monotone" dataKey="volume_litres" name="Volume (L)" stroke="#F47738" strokeWidth={2.5} fill="url(#volFill)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex flex-col items-center justify-center text-center">
              <p className="text-sm text-mutedgrey-dark">No completed measurements yet.</p>
              <Link to="/dashboard/new" className="mt-3 text-xs font-bold text-industrial hover:underline">
                Upload your first parcel →
              </Link>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-3xl border border-ivory-300 bg-white p-6 shadow-panel">
          <div className="mb-5">
            <h2 className="font-display text-base font-bold text-charcoal">Category Distribution</h2>
            <p className="text-xs text-mutedgrey-dark">Shipping classification breakdown</p>
          </div>
          {data && data.category_distribution.some((c) => c.value > 0) ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={data.category_distribution} margin={{ top: 6, right: 6, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAE4D6" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#5E6368' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#5E6368' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#171A1D',
                    border: 'none',
                    borderRadius: '12px',
                    color: '#F5F2EA',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="value" name="Packages" radius={[8, 8, 0, 0]}>
                  {data.category_distribution.map((_, idx) => (
                    <Cell key={idx} fill={BAR_COLORS[idx % BAR_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center text-sm text-mutedgrey-dark">
              Analyze a package to populate distribution.
            </div>
          )}
        </div>
      </div>

      {/* Recent Measurement History Table */}
      <div className="rounded-3xl border border-ivory-300 bg-white shadow-panel overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-ivory-200">
          <h2 className="font-display text-base font-bold text-charcoal">Recent Measurements</h2>
          <Link to="/dashboard/history" className="inline-flex items-center gap-1 text-xs font-semibold text-industrial hover:underline">
            View Full History
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-ivory text-[11px] uppercase tracking-wider text-mutedgrey-dark">
              <tr>
                <th className="px-6 py-3">Package</th>
                <th className="px-4 py-3">Dimensions (cm)</th>
                <th className="px-4 py-3">Volume</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-6 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-200">
              {data && data.recent_measurements.length > 0 ? (
                data.recent_measurements.map((m) => (
                  <tr key={m.id} className="hover:bg-ivory/60 transition-colors">
                    <td className="px-6 py-3.5">
                      <p className="font-semibold text-charcoal">{m.package.package_name}</p>
                      <p className="num-mono text-[11px] text-mutedgrey-dark">{m.package.package_code}</p>
                    </td>
                    <td className="px-4 py-3.5 num-mono text-xs text-charcoal">
                      {m.length_cm != null ? `${m.length_cm.toFixed(1)} × ${m.width_cm?.toFixed(1)} × ${m.height_cm?.toFixed(1)}` : '—'}
                    </td>
                    <td className="px-4 py-3.5 num-mono text-xs font-semibold text-industrial">
                      {m.volume_litres != null ? `${m.volume_litres.toFixed(2)} L` : '—'}
                    </td>
                    <td className="px-4 py-3.5">
                      {m.shipping_category ? <StatusBadge status={m.shipping_category} /> : '—'}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={m.processing_status} />
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <Link
                        to={`/measurements/${m.id}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-ivory px-3 py-1.5 text-xs font-semibold text-charcoal hover:bg-industrial hover:text-charcoal transition-colors"
                      >
                        Inspect
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-sm text-mutedgrey-dark">
                    No measurements recorded yet. Click <span className="font-semibold text-charcoal">New Measurement</span> to analyze a parcel!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
};
