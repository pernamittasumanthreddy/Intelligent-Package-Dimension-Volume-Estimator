import React, { useState } from 'react';
import { KeyRound, Loader2, ShieldCheck } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { authApi, extractErrorMessage } from '../../services/api';
import { useToast } from '../../hooks/useToast';
import { useAuth } from '../../hooks/useAuth';

export const SettingsPage: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [pw, setPw] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.new_password.length < 8) {
      toast('New password must be at least 8 characters.', 'warning');
      return;
    }
    if (pw.new_password !== pw.confirm_password) {
      toast('New passwords do not match.', 'warning');
      return;
    }
    setSubmitting(true);
    try {
      await authApi.changePassword(pw);
      setPw({ current_password: '', new_password: '', confirm_password: '' });
      toast('Password updated securely.', 'success');
    } catch (err) {
      toast(extractErrorMessage(err, 'Unable to change password.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout title="Settings" subtitle="Security controls and local platform details.">
      <div className="max-w-2xl space-y-6">
        <div className="rounded-3xl border border-ivory-300 bg-white p-7 shadow-panel">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-industrial mb-4">
            <KeyRound className="h-4 w-4" />
            Change Password
          </div>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-mutedgrey-dark mb-1">Current Password</label>
              <input
                type="password"
                value={pw.current_password}
                onChange={(e) => setPw({ ...pw, current_password: e.target.value })}
                className="w-full rounded-xl border border-ivory-300 bg-ivory px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-mutedgrey-dark mb-1">New Password</label>
                <input
                  type="password"
                  value={pw.new_password}
                  onChange={(e) => setPw({ ...pw, new_password: e.target.value })}
                  className="w-full rounded-xl border border-ivory-300 bg-ivory px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-mutedgrey-dark mb-1">Confirm New Password</label>
                <input
                  type="password"
                  value={pw.confirm_password}
                  onChange={(e) => setPw({ ...pw, confirm_password: e.target.value })}
                  className="w-full rounded-xl border border-ivory-300 bg-ivory px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-charcoal px-5 py-2.5 text-sm font-semibold text-ivory hover:bg-industrial hover:text-charcoal transition-colors disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Update Password
            </button>
          </form>
        </div>

        <div className="rounded-3xl border border-ivory-300 bg-white p-6 shadow-panel flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-success shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-bold text-charcoal">Session &amp; Privacy Guarantee</p>
            <p className="mt-1 text-mutedgrey-dark leading-relaxed">
              Signed in as <span className="font-semibold text-charcoal">{user?.email}</span> using rotating JWT tokens.
              All package photographs, contour overlays, and PDF sheets remain strictly within your local PackVision server with zero external API calls.
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};
