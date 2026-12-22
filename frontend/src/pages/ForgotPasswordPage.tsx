import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import authWarehouse from '../assets/auth-warehouse.jpg';
import { Logo } from '../components/Logo';
import { authApi, extractErrorMessage } from '../services/api';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await authApi.forgotPassword(email.trim());
      setMessage(res.detail);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-charcoal p-4">
      <img src={authWarehouse} alt="Warehouse background" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-charcoal/85" />
      <div className="relative z-10 w-full max-w-md rounded-3xl border border-white/15 bg-charcoal/80 backdrop-blur-xl p-8 text-ivory shadow-panel-dark">
        <Logo theme="dark" />
        <h1 className="mt-6 font-display text-2xl font-bold">Reset Password</h1>
        <p className="mt-1.5 text-sm text-ivory/65">
          Enter your account email and we will notify your local PackVision administrator.
        </p>

        {message ? (
          <div className="mt-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-100 flex items-start gap-2.5">
            <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
            <p>{message}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && <div className="rounded-xl border border-red-400/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">{error}</div>}
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@warehouse.com"
              className="w-full rounded-xl border border-white/15 bg-charcoal-900/75 px-4 py-3 text-sm text-ivory placeholder:text-mutedgrey focus:border-industrial focus:outline-none"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-industrial px-5 py-3 text-sm font-bold text-charcoal hover:bg-industrial-hover disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Submit Reset Request
            </button>
          </form>
        )}

        <Link to="/signin" className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-ivory/80 hover:text-industrial">
          <ArrowLeft className="h-4 w-4" />
          Back to Sign In
        </Link>
      </div>
    </div>
  );
};
