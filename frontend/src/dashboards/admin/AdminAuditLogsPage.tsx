import React, { useEffect, useState } from 'react';
import { History, Loader2, Search } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { adminApi, extractErrorMessage } from '../../services/api';
import { AuditLogEntry } from '../../types';
import { useToast } from '../../hooks/useToast';

export const AdminAuditLogsPage: React.FC = () => {
  const { toast } = useToast();
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [action, setAction] = useState('');

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (search.trim()) params.search = search.trim();
    if (action) params.action = action;

    adminApi
      .auditLogs(params)
      .then((res) => setLogs(res.results))
      .catch((err) => toast(extractErrorMessage(err, 'Could not load audit logs.'), 'error'))
      .finally(() => setLoading(false));
  }, [search, action]);

  return (
    <DashboardLayout
      variant="admin"
      title="Audit Activity Log"
      subtitle="Persistent governance trail of admin account, model, and threshold rule actions."
    >
      <div className="mb-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="relative">
          <Search className="h-4 w-4 text-mutedgrey absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search actor email or action summary..."
            className="w-full rounded-xl border border-ivory-300 bg-white pl-10 pr-4 py-2.5 text-sm"
          />
        </div>
        <select value={action} onChange={(e) => setAction(e.target.value)} className="rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm">
          <option value="">All Actions</option>
          <option value="user_status_toggled">User Status Toggled</option>
          <option value="user_deleted">User Deleted</option>
          <option value="model_status_changed">Model Status Changed</option>
          <option value="shipping_rule_updated">Shipping Rule Updated</option>
        </select>
      </div>

      <div className="rounded-3xl border border-ivory-300 bg-white shadow-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-ivory text-[11px] uppercase tracking-wider text-mutedgrey-dark">
              <tr>
                <th className="px-5 py-3">Timestamp</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Target</th>
                <th className="px-5 py-3">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-200">
              {loading ? (
                <tr><td colSpan={5} className="py-12 text-center"><Loader2 className="h-6 w-6 animate-spin text-industrial mx-auto" /></td></tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-mutedgrey-dark">
                    <History className="h-6 w-6 mx-auto mb-2 text-mutedgrey" />
                    No audit events logged yet.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-ivory/60">
                    <td className="px-5 py-3 num-mono text-xs text-mutedgrey-dark whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-charcoal">{log.actor_email}</td>
                    <td className="px-4 py-3">
                      <span className="num-mono rounded-full bg-ivory border border-ivory-300 px-2.5 py-0.5 text-[10px] font-bold text-charcoal">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 num-mono text-xs text-mutedgrey-dark">
                      {log.target_type} #{log.target_id}
                    </td>
                    <td className="px-5 py-3 text-xs text-charcoal">{log.summary}</td>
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
