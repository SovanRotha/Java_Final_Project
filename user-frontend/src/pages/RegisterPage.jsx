import { useState } from 'react';
import { Clapperboard, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { getErrorMessage, getFieldErrors } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { isValidEmail } from '../utils/format';

export default function RegisterPage() {
  const { isAuthenticated, register } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const redirect = searchParams.get('redirect') || '/';

  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPw, setShowPw] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to={redirect} replace />;

  const validate = () => {
    const errs = {};
    const trimmedName = form.name.trim();
    if (!trimmedName) errs.name = 'Full name is required.';
    else if (trimmedName.length < 2 || trimmedName.length > 100) {
      errs.name = 'Name must be between 2 and 100 characters.';
    }

    if (!form.email.trim()) errs.email = 'Email address is required.';
    else if (!isValidEmail(form.email)) errs.email = 'Please enter a valid email address.';

    if (!form.password) errs.password = 'Password is required.';
    else if (form.password.length < 6) errs.password = 'Password must be at least 6 characters.';

    if (form.confirmPassword !== form.password) {
      errs.confirmPassword = 'Passwords do not match.';
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;

    setLoading(true);
    try {
      await register(form.name.trim(), form.email.trim(), form.password);
      navigate(redirect, { replace: true });
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const setField = (key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }));
    if (fieldErrors[key]) setFieldErrors((prev) => ({ ...prev, [key]: '' }));
  };

  return (
    <div className="mx-auto max-w-md py-8">
      <div className="rounded-3xl border border-white/[0.08] bg-[#202027]/95 p-8 shadow-2xl">
        <div className="mb-6 text-center">
          <span className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E50914] text-white shadow-lg shadow-[#E50914]/25">
            <Clapperboard className="h-5 w-5" />
          </span>
          <h1 className="text-2xl font-extrabold tracking-tight">Create Account</h1>
          <p className="mt-1 text-sm text-zinc-400">Join CineBook to book cinema seats</p>
        </div>

        {error && (
          <div role="alert" className="mb-4 rounded-xl border border-red-800/80 bg-red-950/60 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        <form noValidate onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400">Full Name</label>
            <div className="relative">
              <User className="absolute left-3.5 top-3 h-4 w-4 text-zinc-500" />
              <input
                value={form.name}
                onChange={(e) => setField('name', e.target.value)}
                placeholder="Dona"
                className={`w-full rounded-xl border bg-[#101014] py-2.5 pl-10 pr-4 text-sm text-white outline-none transition-colors ${
                  fieldErrors.name ? 'border-red-500' : 'border-white/[0.1] focus:border-[#E50914]'
                }`}
              />
            </div>
            {fieldErrors.name && <p className="mt-1 text-xs text-red-400">{fieldErrors.name}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400">Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 h-4 w-4 text-zinc-500" />
              <input
                type="email"
                value={form.email}
                onChange={(e) => setField('email', e.target.value)}
                placeholder="you@example.com"
                className={`w-full rounded-xl border bg-[#101014] py-2.5 pl-10 pr-4 text-sm text-white outline-none transition-colors ${
                  fieldErrors.email ? 'border-red-500' : 'border-white/[0.1] focus:border-[#E50914]'
                }`}
              />
            </div>
            {fieldErrors.email && <p className="mt-1 text-xs text-red-400">{fieldErrors.email}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 h-4 w-4 text-zinc-500" />
              <input
                type={showPw ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => setField('password', e.target.value)}
                placeholder="At least 6 characters"
                className={`w-full rounded-xl border bg-[#101014] py-2.5 pl-10 pr-10 text-sm text-white outline-none transition-colors ${
                  fieldErrors.password ? 'border-red-500' : 'border-white/[0.1] focus:border-[#E50914]'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                aria-label={showPw ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-2.5 text-zinc-400 hover:text-white"
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {fieldErrors.password && <p className="mt-1 text-xs text-red-400">{fieldErrors.password}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400">Confirm Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 h-4 w-4 text-zinc-500" />
              <input
                type={showPw ? 'text' : 'password'}
                value={form.confirmPassword}
                onChange={(e) => setField('confirmPassword', e.target.value)}
                placeholder="Re-enter password"
                className={`w-full rounded-xl border bg-[#101014] py-2.5 pl-10 pr-4 text-sm text-white outline-none transition-colors ${
                  fieldErrors.confirmPassword ? 'border-red-500' : 'border-white/[0.1] focus:border-[#E50914]'
                }`}
              />
            </div>
            {fieldErrors.confirmPassword && <p className="mt-1 text-xs text-red-400">{fieldErrors.confirmPassword}</p>}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#E50914] py-3 text-sm font-bold text-white shadow-lg shadow-[#E50914]/25 transition-all hover:bg-red-600 disabled:opacity-60"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-zinc-400">
          Already registered?{' '}
          <Link to={`/login?redirect=${encodeURIComponent(redirect)}`} className="font-semibold text-[#E50914] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
