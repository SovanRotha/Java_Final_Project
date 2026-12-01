import { Clapperboard, Menu, Ticket, User, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    setOpen(false);
    navigate('/');
  };

  const linkCls = ({ isActive }) =>
    `relative rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
      isActive
        ? 'bg-white/[0.08] text-white shadow-xs'
        : 'text-zinc-400 hover:text-white hover:bg-white/[0.04]'
    }`;

  const initial = user?.name ? user.name.trim().charAt(0).toUpperCase() : 'U';

  return (
    <header className="no-print sticky top-0 z-40 border-b border-white/[0.07] bg-[#101014]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="group flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E50914] text-white shadow-lg shadow-[#E50914]/25 transition-transform group-hover:scale-105">
            <Clapperboard className="h-4 w-4" />
          </span>
          <span className="text-lg font-extrabold tracking-tight">
            Cine<span className="text-[#E50914]">Book</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1 rounded-full border border-white/[0.07] bg-[#202027]/70 p-1">
          <NavLink to="/" end className={linkCls}>Home</NavLink>
          <NavLink to="/movies" className={linkCls}>Movies</NavLink>
          {isAuthenticated && (
            <NavLink to="/my-bookings" className={linkCls}>
              <span className="inline-flex items-center gap-1.5">
                <Ticket className="h-3.5 w-3.5 text-[#E50914]" /> My Bookings
              </span>
            </NavLink>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#202027] pl-1.5 pr-3.5 py-1 text-sm text-zinc-200">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E50914] text-xs font-bold text-white">
                  {initial}
                </span>
                <span className="font-medium max-w-[120px] truncate">{user?.name}</span>
              </div>
              <button
                onClick={handleLogout}
                className="rounded-xl border border-white/[0.1] px-3.5 py-1.5 text-xs font-semibold text-zinc-300 transition-colors hover:border-white/30 hover:text-white"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:text-white"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-[#E50914] px-4 py-2 text-sm font-semibold text-white shadow-md shadow-[#E50914]/25 transition-all hover:bg-red-600"
              >
                Create Account
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="md:hidden rounded-xl border border-white/[0.08] bg-[#202027] p-2 text-zinc-300 hover:text-white"
          aria-label="Toggle navigation"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-white/[0.07] bg-[#101014] px-4 py-4 space-y-1.5">
          <Link to="/" onClick={() => setOpen(false)} className="block rounded-xl px-4 py-2.5 text-sm font-medium hover:bg-[#202027]">Home</Link>
          <Link to="/movies" onClick={() => setOpen(false)} className="block rounded-xl px-4 py-2.5 text-sm font-medium hover:bg-[#202027]">Movies</Link>
          {isAuthenticated && (
            <Link to="/my-bookings" onClick={() => setOpen(false)} className="block rounded-xl px-4 py-2.5 text-sm font-medium hover:bg-[#202027]">My Bookings</Link>
          )}
          <div className="pt-3 mt-2 border-t border-white/[0.07] flex gap-2">
            {isAuthenticated ? (
              <button onClick={handleLogout} className="w-full rounded-xl border border-white/[0.1] py-2.5 text-sm font-semibold">
                Sign Out ({user?.name})
              </button>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)} className="flex-1 text-center rounded-xl border border-white/[0.1] py-2.5 text-sm font-semibold">Sign In</Link>
                <Link to="/register" onClick={() => setOpen(false)} className="flex-1 text-center rounded-xl bg-[#E50914] py-2.5 text-sm font-semibold">Create Account</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
