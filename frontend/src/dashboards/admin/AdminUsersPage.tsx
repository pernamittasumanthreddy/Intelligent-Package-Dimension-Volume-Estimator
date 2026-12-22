import React, { useEffect, useState } from 'react';
import { Loader2, Power, Search, Trash2 } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusBadge } from '../../components/StatusBadge';
import { ConfirmModal } from '../../components/ConfirmModal';
import { adminApi, extractErrorMessage } from '../../services/api';
import { User } from '../../types';
import { useToast } from '../../hooks/useToast';
import { useAuth } from '../../hooks/useAuth';

export const AdminUsersPage: React.FC = () => {
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search.trim()) params.search = search.trim();
      if (statusFilter) params.account_status = statusFilter;
      if (roleFilter) params.role = roleFilter;
      const res = await adminApi.users(params);
      setUsers(res.results);
    } catch (err) {
      toast(extractErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [search, statusFilter, roleFilter]);

  const handleToggle = async (u: User) => {
    try {
      const updated = await adminApi.toggleUserStatus(u.id);
      toast(`${updated.email} is now ${updated.account_status}.`, 'success');
      load();
    } catch (err) {
      toast(extractErrorMessage(err), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await adminApi.deleteUser(deleteTarget.id);
      toast(`Deleted account ${deleteTarget.email}.`, 'success');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast(extractErrorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <DashboardLayout variant="admin" title="User Management" subtitle="Search, filter, activate/deactivate, or remove registered accounts.">
      <div className="mb-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="h-4 w-4 text-mutedgrey absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, phone..."
            className="w-full rounded-xl border border-ivory-300 bg-white pl-10 pr-4 py-2.5 text-sm"
          />
        </div>
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm">
          <option value="">All Roles</option>
          <option value="customer">Customer</option>
          <option value="admin">Admin</option>
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="rounded-xl border border-ivory-300 bg-white px-4 py-2.5 text-sm">
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div className="rounded-3xl border border-ivory-300 bg-white shadow-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-ivory text-[11px] uppercase tracking-wider text-mutedgrey-dark">
              <tr>
                <th className="px-5 py-3">User</th>
                <th className="px-4 py-3">Role / Type</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Measurements</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-200">
              {loading ? (
                <tr><td colSpan={6} className="py-12 text-center"><Loader2 className="h-6 w-6 animate-spin text-industrial mx-auto" /></td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan={6} className="py-12 text-center text-mutedgrey-dark">No users matched your filter.</td></tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-ivory/60">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-charcoal">{u.full_name}</p>
                      <p className="text-xs text-mutedgrey-dark">{u.email}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs capitalize">
                      <span className="font-semibold text-charcoal">{u.role}</span> · {u.account_type}
                    </td>
                    <td className="px-4 py-3.5 num-mono text-xs text-mutedgrey-dark">{u.phone || '—'}</td>
                    <td className="px-4 py-3.5 num-mono text-xs font-bold text-industrial">{u.measurement_count ?? 0}</td>
                    <td className="px-4 py-3.5"><StatusBadge status={u.account_status} /></td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          disabled={u.id === currentUser?.id}
                          onClick={() => handleToggle(u)}
                          title={u.account_status === 'active' ? 'Deactivate' : 'Activate'}
                          className="rounded-lg border border-ivory-300 p-2 text-charcoal hover:border-industrial disabled:opacity-35"
                        >
                          <Power className="h-3.5 w-3.5" />
                        </button>
                        <button
                          disabled={u.id === currentUser?.id}
                          onClick={() => setDeleteTarget(u)}
                          title="Delete Account"
                          className="rounded-lg border border-red-200 bg-red-50 p-2 text-red-600 hover:bg-red-100 disabled:opacity-35"
                        >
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
        title="Delete User Account"
        description={`Permanently delete ${deleteTarget?.full_name} (${deleteTarget?.email}) and all their package measurement records?`}
        confirmLabel="Delete Account"
        loading={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </DashboardLayout>
  );
};
