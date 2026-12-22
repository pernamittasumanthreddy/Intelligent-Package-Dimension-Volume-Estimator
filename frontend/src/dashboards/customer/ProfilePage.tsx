import React, { useState } from 'react';
import { Loader2, Save, User as UserIcon } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { authApi, extractErrorMessage } from '../../services/api';

export const ProfilePage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
    company_name: user?.company_name || '',
    account_type: user?.account_type || 'individual',
    preferred_unit: user?.preferred_unit || 'cm',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await authApi.updateMe(form);
      await refreshUser();
      toast('Profile updated successfully.', 'success');
    } catch (err) {
      toast(extractErrorMessage(err, 'Could not update profile.'), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout title="Profile" subtitle="Manage your operator identity and workspace preferences.">
      <div className="max-w-2xl rounded-3xl border border-ivory-300 bg-white p-7 shadow-panel">
        <div className="flex items-center gap-4 pb-6 border-b border-ivory-200">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-charcoal text-industrial font-display text-2xl font-bold">
            {user?.full_name?.slice(0, 1).toUpperCase() || <UserIcon />}
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-charcoal">{user?.full_name}</h2>
            <p className="text-sm text-mutedgrey-dark">{user?.email}</p>
            <p className="num-mono text-[11px] uppercase tracking-wider text-industrial mt-1">
              {user?.role} account · {user?.measurement_count || 0} measurements
            </p>
          </div>
        </div>

        <form onSubmit={handleSave} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-mutedgrey-dark mb-1">Full Name</label>
              <input
                type="text"
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                className="w-full rounded-xl border border-ivory-300 bg-ivory px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-mutedgrey-dark mb-1">Phone Number</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-xl border border-ivory-300 bg-ivory px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-mutedgrey-dark mb-1">Company / Warehouse</label>
              <input
                type="text"
                value={form.company_name}
                onChange={(e) => setForm({ ...form, company_name: e.target.value })}
                placeholder="Optional organization"
                className="w-full rounded-xl border border-ivory-300 bg-ivory px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-mutedgrey-dark mb-1">Account Type</label>
              <select
                value={form.account_type}
                onChange={(e) => setForm({ ...form, account_type: e.target.value as typeof form.account_type })}
                className="w-full rounded-xl border border-ivory-300 bg-ivory px-3.5 py-2.5 text-sm"
              >
                <option value="individual">Individual</option>
                <option value="business">E-Commerce / Business</option>
                <option value="logistics">Logistics / Warehouse</option>
                <option value="enterprise">Enterprise</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-mutedgrey-dark mb-1">Default Measurement Unit</label>
            <select
              value={form.preferred_unit}
              onChange={(e) => setForm({ ...form, preferred_unit: e.target.value })}
              className="w-full sm:w-48 rounded-xl border border-ivory-300 bg-ivory px-3.5 py-2.5 text-sm"
            >
              <option value="cm">Centimetres (cm)</option>
              <option value="mm">Millimetres (mm)</option>
              <option value="in">Inches (in)</option>
              <option value="m">Metres (m)</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-industrial px-6 py-2.5 text-sm font-bold text-charcoal hover:bg-industrial-hover transition-colors disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Profile Changes
          </button>
        </form>
      </div>
    </DashboardLayout>
  );
};
