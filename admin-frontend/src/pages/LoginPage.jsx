import { useState } from 'react';
import { Clapperboard, Eye, EyeOff, Lock, Mail, Sparkles } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage, getFieldErrors } from '../api/client';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const { isAdmin, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAdmin) return <Navigate to="/" replace />;

  const validate = () => {
    const errs = {};
    if (!email.trim()) errs.email = 'Administrator email is required.';
    else if (!EMAIL_RE.test(email.trim())) errs.email = 'Please enter a valid email address.';
    if (!password) errs.password = 'Password is required.';
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;

    setLoading(true);
    try {
      await login(email.trim(), password);
      navigate('/', { replace: true });
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setEmail('admin@cinema.com');
    setPassword('Admin123!');
    setFieldErrors({});
    setError('');
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl border border-white/[0.08] bg-[#202027]/95 p-8 text-white shadow-2xl">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E50914] text-white shadow-lg shadow-[#E50914]/25">
            <Clapperboard className="h-5 w-5" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Cine<span className="text-[#E50914]">Book</span> Admin
          </h1>
          <p className="mt-1 text-sm text-zinc-400">Sign in with an administrator account</p>
        </div>

        {error && (
          <div role="alert" className="mb-4 rounded-xl border border-red-800 bg-red-950/70 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}

        <form noValidate onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400">Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3 h-4 w-4 text-zinc-500" />
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors({ ...fieldErrors, email: '' });
                }}
                placeholder="admin@cinema.com"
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
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors({ ...fieldErrors, password: '' });
                }}
                placeholder="••••••••"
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

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#E50914] py-3 text-sm font-bold text-white shadow-lg shadow-[#E50914]/25 transition-all hover:bg-red-600 disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-[#101014]/70 p-3 text-xs text-zinc-400">
          <div>
            <p className="font-semibold text-zinc-300">Demo Admin</p>
            <p className="font-mono-num text-[11px]">admin@cinema.com · Admin123!</p>
          </div>
          <button
            type="button"
            onClick={fillDemo}
            className="inline-flex items-center gap-1 rounded-lg border border-white/[0.12] bg-[#202027] px-2.5 py-1.5 text-xs font-semibold text-white hover:border-[#E50914]"
          >
            <Sparkles className="h-3 w-3 text-[#E50914]" /> Autofill
          </button>
        </div>
      </div>
    </div>
  );
}
