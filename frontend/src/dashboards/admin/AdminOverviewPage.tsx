import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Box, Calendar, Clock, Cpu, Loader2, Users } from 'lucide-react';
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
import { adminApi, analyticsApi, extractErrorMessage } from '../../services/api';
import { AdminAnalytics } from '../../types';
import { useToast } from '../../hooks/useToast';

const COLORS = ['#F47738', '#171A1D', '#2E7D5B', '#92979C', '#C65218'];

export const AdminOverviewPage: React.FC = () => {
  const { toast } = useToast();
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyticsApi
      .admin()
      .then(setAnalytics)
      .catch((err) => toast(extractErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout variant="admin" title="Admin Overview">
        <div className="flex h-64 items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-industrial" /></div>
      </DashboardLayout>
    );
  }

  const s = analytics?.summary;
  const kpis = [
    { label: 'Registered Users', value: s?.total_users || 0, icon: Users },
    { label: 'Total Measurements', value: s?.total_measurements || 0, icon: Box },
    { label: 'Daily Uploads', value: s?.daily_measurements || 0, icon: Calendar },
    { label: 'Monthly Uploads', value: s?.monthly_measurements || 0, icon: Activity },
    { label: 'Success Rate', value: s?.success_rate_pct || 0, decimals: 1, suffix: '%', icon: Cpu },
    { label: 'Avg Runtime', value: s?.avg_processing_time_ms || 0, suffix: ' ms', icon: Clock },
  ];

  return (
    <DashboardLayout
      variant="admin"
      title="Admin Command Overview"
      subtitle={`Most common package type: ${s?.most_common_package_type || 'N/A'}`}
    >
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div key={k.label} className="rounded-2xl border border-ivory-300 bg-white p-4 shadow-panel">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-mutedgrey-dark">{k.label}</span>
                <Icon className="h-4 w-4 text-industrial" />
              </div>
              <p className="text-2xl font-bold text-charcoal">
                <AnimatedCounter value={k.value} decimals={k.decimals || 0} suffix={k.suffix || ''} />
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
        <div className="lg:col-span-7 rounded-3xl border border-ivory-300 bg-white p-6 shadow-panel">
          <h2 className="font-display text-base font-bold text-charcoal mb-1">Daily Upload Trend (14 Days)</h2>
          <p className="text-xs text-mutedgrey-dark mb-4">Real database ingestion activity</p>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={analytics?.daily_trends || []} margin={{ left: -18, right: 8 }}>
              <defs>
                <linearGradient id="adminTrend" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F47738" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#F47738" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#EAE4D6" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#5E6368' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#5E6368' }} />
              <Tooltip contentStyle={{ backgroundColor: '#171A1D', border: 'none', borderRadius: 12, color: '#F5F2EA', fontSize: 12 }} />
              <Area type="monotone" dataKey="uploads" stroke="#F47738" strokeWidth={2.5} fill="url(#adminTrend)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="lg:col-span-5 rounded-3xl border border-ivory-300 bg-white p-6 shadow-panel">
          <h2 className="font-display text-base font-bold text-charcoal mb-1">Classification Distribution</h2>
          <p className="text-xs text-mutedgrey-dark mb-4">Completed shipping categories</p>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={analytics?.classification_distribution || []} margin={{ left: -18, right: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EAE4D6" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#5E6368' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#5E6368' }} />
              <Tooltip contentStyle={{ backgroundColor: '#171A1D', border: 'none', borderRadius: 12, color: '#F5F2EA', fontSize: 12 }} />
              <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                {(analytics?.classification_distribution || []).map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quick Admin Links */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { to: '/admin/users', title: 'Manage Customers', desc: 'Search, filter, activate, deactivate, or delete accounts.' },
          { to: '/admin/measurements', title: 'Inspect Measurements', desc: 'Audit uploaded images, dimensions, and delete invalid records.' },
          { to: '/admin/models', title: 'Model Registry', desc: 'Track metrics, upload new weights, and switch active CV engine.' },
        ].map((card) => (
          <Link key={card.to} to={card.to} className="rounded-2xl border border-ivory-300 bg-charcoal text-ivory p-5 hover:border-industrial transition-colors">
            <h3 className="font-bold text-base">{card.title}</h3>
            <p className="mt-1 text-xs text-ivory/70">{card.desc}</p>
            <p className="mt-3 text-xs font-semibold text-industrial">Open Module →</p>
          </Link>
        ))}
      </div>
    </DashboardLayout>
  );
};
