import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, Loader2, ShieldCheck } from 'lucide-react';
import authWarehouse from '../assets/auth-warehouse.jpg';
import { Logo } from '../components/Logo';
import { authApi, extractErrorMessage } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { INDUSTRIAL_EASE } from '../animations/motion';

export const SignInPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setSession } = useAuth();
  const { toast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await authApi.login({ email: email.trim(), password, remember_me: rememberMe });
      setSession(data.user, data.tokens);
      toast(`Welcome back, ${data.user.full_name.split(' ')[0]}!`, 'success');
      const from = (location.state as { from?: string } | null)?.from;
      if (from) {
        navigate(from, { replace: true });
      } else if (data.user.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to sign in. Check your credentials.'));
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (role: 'customer' | 'admin') => {
    if (role === 'admin') {
      setEmail('admin@packvision.ai');
      setPassword('AdminPass123!');
    } else {
      setEmail('demo@packvision.ai');
      setPassword('DemoPass123!');
    }
    setError('');
  };

  return (
    <div className="relative min-h-screen w-full flex bg-charcoal overflow-hidden">
      {/* Full-screen twilight warehouse photograph */}
      <img
        src={authWarehouse}
        alt="Modern automated logistics warehouse with stacked cardboard shipping boxes and orange accent lighting"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-charcoal/92 via-charcoal/78 to-charcoal/88" />
      <div className="absolute inset-0 industrial-grid-dark opacity-45 pointer-events-none" />

      {/* Warm orange industrial accent edge light */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-industrial/20 blur-3xl" />

      <div className="relative z-10 flex w-full max-w-7xl mx-auto flex-col lg:flex-row items-center justify-between px-4 sm:px-8 py-10 gap-10">
        {/* Left Editorial Brand Context */}
        <div className="hidden lg:flex flex-col justify-between max-w-md text-ivory space-y-10">
          <Link to="/">
            <Logo theme="dark" />
          </Link>
          <div>
            <p className="num-mono text-xs uppercase tracking-[0.2em] text-industrial mb-3">
              Operator Access
            </p>
            <h1 className="font-display text-4xl font-bold leading-[1.08] tracking-tight">
              Calibrated precision from dock to dispatch.
            </h1>
            <p className="mt-4 text-sm text-ivory/75 leading-relaxed">
              Sign in to upload parcels, manage multi-view calibration history, inspect 3D geometry, and export PDF shipping sheets.
            </p>
          </div>
          <div className="rounded-2xl border border-white/12 bg-charcoal/70 backdrop-blur-md p-4">
            <div className="flex items-center gap-2 text-xs text-ivory/80 mb-2.5">
              <ShieldCheck className="h-4 w-4 text-industrial" />
              <span className="num-mono uppercase tracking-[0.12em]">Local Demo Accounts</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fillDemo('customer')}
                className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-ivory hover:border-industrial hover:text-industrial transition-colors"
              >
                Use Customer Demo
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin')}
                className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-ivory hover:border-industrial hover:text-industrial transition-colors"
              >
                Use Admin Demo
              </button>
            </div>
          </div>
        </div>

        {/* Right Blurred Glass Sign-In Panel */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: INDUSTRIAL_EASE }}
          className="w-full max-w-md rounded-3xl border border-white/15 bg-charcoal/75 backdrop-blur-xl p-7 sm:p-9 shadow-panel-dark text-ivory"
        >
          <div className="lg:hidden mb-6">
            <Link to="/"><Logo theme="dark" /></Link>
          </div>

          <h2 className="font-display text-2xl font-bold tracking-tight">Sign in to PackVision</h2>
          <p className="mt-1.5 text-sm text-ivory/65">Enter your credentials to access your workspace.</p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
            {error && (
              <div className="rounded-xl border border-red-400/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="signin-email" className="block text-xs font-semibold uppercase tracking-wider text-ivory/75 mb-1.5">
                Email Address
              </label>
              <input
                id="signin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@warehouse.com"
                autoComplete="email"
                className="w-full rounded-xl border border-white/15 bg-charcoal-900/70 px-4 py-3 text-sm text-ivory placeholder:text-mutedgrey focus:border-industrial focus:outline-none transition-colors"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="signin-password" className="block text-xs font-semibold uppercase tracking-wider text-ivory/75">
                  Password
                </label>
                <Link to="/forgot-password" className="text-xs font-medium text-industrial hover:underline">
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="signin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-white/15 bg-charcoal-900/70 px-4 py-3 pr-11 text-sm text-ivory placeholder:text-mutedgrey focus:border-industrial focus:outline-none transition-colors"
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

            <label className="flex items-center gap-2.5 text-sm text-ivory/75 cursor-pointer select-none pt-1">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-white/25 bg-charcoal-900 accent-industrial"
              />
              Remember Me on this station
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-industrial px-5 py-3 text-sm font-bold text-charcoal hover:bg-industrial-hover transition-all shadow-industrial disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing In...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Mobile demo buttons */}
          <div className="lg:hidden mt-5 flex gap-2 justify-center">
            <button type="button" onClick={() => fillDemo('customer')} className="text-[11px] text-ivory/75 underline hover:text-industrial">
              Customer demo
            </button>
            <span className="text-ivory/30">·</span>
            <button type="button" onClick={() => fillDemo('admin')} className="text-[11px] text-ivory/75 underline hover:text-industrial">
              Admin demo
            </button>
          </div>

          <p className="mt-6 text-center text-sm text-ivory/65">
            New to PackVision?{' '}
            <Link to="/signup" className="font-semibold text-industrial hover:underline">
              Create an Account
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};
