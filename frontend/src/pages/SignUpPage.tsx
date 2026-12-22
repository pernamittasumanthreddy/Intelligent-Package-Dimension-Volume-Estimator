import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, Loader2 } from 'lucide-react';
import authWarehouse from '../assets/auth-warehouse.jpg';
import { Logo } from '../components/Logo';
import { authApi, extractErrorMessage } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { INDUSTRIAL_EASE } from '../animations/motion';

function getPasswordStrength(pw: string): { score: number; label: string; color: string } {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { score, label: 'Weak', color: 'bg-red-500' };
  if (score === 2) return { score, label: 'Fair', color: 'bg-amber-400' };
  if (score === 3) return { score, label: 'Strong', color: 'bg-industrial' };
  return { score, label: 'Very Strong', color: 'bg-emerald-500' };
}

export const SignUpPage: React.FC = () => {
  const navigate = useNavigate();
  const { setSession } = useAuth();
  const { toast } = useToast();

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    account_type: 'logistics',
    password: '',
    confirm_password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const strength = useMemo(() => getPasswordStrength(form.password), [form.password]);

  const update = (field: string, value: string) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (form.full_name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (form.password !== form.confirm_password) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await authApi.register({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        account_type: form.account_type,
        password: form.password,
        confirm_password: form.confirm_password,
      });
      setSession(data.user, data.tokens);
      toast('Account created! Welcome to PackVision AI.', 'success');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to create account.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center bg-charcoal overflow-hidden py-10 px-4 sm:px-8">
      <img
        src={authWarehouse}
        alt="Automated logistics fulfillment warehouse interior with cardboard boxes"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-charcoal/92 via-charcoal/80 to-charcoal/90" />
      <div className="absolute inset-0 industrial-grid-dark opacity-40 pointer-events-none" />

      <div className="relative z-10 w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="hidden lg:block lg:col-span-5 text-ivory space-y-6">
          <Link to="/"><Logo theme="dark" /></Link>
          <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight pt-4">
            Start measuring parcels with visual intelligence.
          </h1>
          <p className="text-sm text-ivory/70 leading-relaxed">
            Create your workspace account to access calibrated multi-view estimation, real-time analytics, 3D geometry inspection, and downloadable PDF certificates.
          </p>
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="rounded-2xl border border-white/10 bg-charcoal/65 p-4">
              <p className="num-mono text-2xl font-bold text-industrial">100%</p>
              <p className="text-xs text-ivory/70 mt-1">Locally processed images</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-charcoal/65 p-4">
              <p className="num-mono text-2xl font-bold text-ivory">PDF</p>
              <p className="text-xs text-ivory/70 mt-1">Instant measurement sheets</p>
            </div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: INDUSTRIAL_EASE }}
          className="lg:col-span-7 w-full max-w-xl mx-auto rounded-3xl border border-white/15 bg-charcoal/78 backdrop-blur-xl p-6 sm:p-9 shadow-panel-dark text-ivory"
        >
          <div className="lg:hidden mb-5">
            <Link to="/"><Logo theme="dark" /></Link>
          </div>
          <h2 className="font-display text-2xl font-bold tracking-tight">Create your account</h2>
          <p className="mt-1 text-sm text-ivory/65">Set up your PackVision AI measurement workspace.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {error && (
              <div className="rounded-xl border border-red-400/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="su-name" className="block text-xs font-semibold uppercase tracking-wider text-ivory/75 mb-1.5">
                  Full Name
                </label>
                <input
                  id="su-name"
                  type="text"
                  value={form.full_name}
                  onChange={(e) => update('full_name', e.target.value)}
                  placeholder="Alex Mercer"
                  className="w-full rounded-xl border border-white/15 bg-charcoal-900/70 px-4 py-2.5 text-sm text-ivory placeholder:text-mutedgrey focus:border-industrial focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="su-phone" className="block text-xs font-semibold uppercase tracking-wider text-ivory/75 mb-1.5">
                  Phone Number
                </label>
                <input
                  id="su-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => update('phone', e.target.value)}
                  placeholder="+1 415 555 0199"
                  className="w-full rounded-xl border border-white/15 bg-charcoal-900/70 px-4 py-2.5 text-sm text-ivory placeholder:text-mutedgrey focus:border-industrial focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="su-email" className="block text-xs font-semibold uppercase tracking-wider text-ivory/75 mb-1.5">
                  Email Address
                </label>
                <input
                  id="su-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => update('email', e.target.value)}
                  placeholder="alex@company.com"
                  className="w-full rounded-xl border border-white/15 bg-charcoal-900/70 px-4 py-2.5 text-sm text-ivory placeholder:text-mutedgrey focus:border-industrial focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="su-type" className="block text-xs font-semibold uppercase tracking-wider text-ivory/75 mb-1.5">
                  Account Type
                </label>
                <select
                  id="su-type"
                  value={form.account_type}
                  onChange={(e) => update('account_type', e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-charcoal-900/90 px-4 py-2.5 text-sm text-ivory focus:border-industrial focus:outline-none"
                >
                  <option value="individual">Individual</option>
                  <option value="business">E-Commerce / Business</option>
                  <option value="logistics">Logistics / Warehouse</option>
                  <option value="enterprise">Enterprise</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="su-pw" className="block text-xs font-semibold uppercase tracking-wider text-ivory/75 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="su-pw"
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={(e) => update('password', e.target.value)}
                    placeholder="Min. 8 characters"
                    className="w-full rounded-xl border border-white/15 bg-charcoal-900/70 px-4 py-2.5 pr-10 text-sm text-ivory placeholder:text-mutedgrey focus:border-industrial focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-mutedgrey hover:text-ivory"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label htmlFor="su-cpw" className="block text-xs font-semibold uppercase tracking-wider text-ivory/75 mb-1.5">
                  Confirm Password
                </label>
                <input
                  id="su-cpw"
                  type={showPassword ? 'text' : 'password'}
                  value={form.confirm_password}
                  onChange={(e) => update('confirm_password', e.target.value)}
                  placeholder="Repeat password"
                  className="w-full rounded-xl border border-white/15 bg-charcoal-900/70 px-4 py-2.5 text-sm text-ivory placeholder:text-mutedgrey focus:border-industrial focus:outline-none"
                />
              </div>
            </div>

            {/* Password strength bar */}
            {form.password.length > 0 && (
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-mutedgrey">Password strength</span>
                  <span className="num-mono font-semibold text-ivory">{strength.label}</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5 h-1.5">
                  {[1, 2, 3, 4].map((lvl) => (
                    <div
                      key={lvl}
                      className={`rounded-full transition-colors ${strength.score >= lvl ? strength.color : 'bg-white/10'}`}
                    />
                  ))}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-industrial px-5 py-3 text-sm font-bold text-charcoal hover:bg-industrial-hover transition-all shadow-industrial disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-ivory/65">
            Already have an account?{' '}
            <Link to="/signin" className="font-semibold text-industrial hover:underline">
              Sign In
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};
