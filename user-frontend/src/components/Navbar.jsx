import { Menu, User, X } from 'lucide-react';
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
    `rounded-full px-4 py-2 text-sm font-medium transition-colors ${
      isActive ? 'bg-[#202027] text-white border-b-2 border-[#E50914]' : 'text-zinc-400 hover:text-white hover:bg-[#202027]'
    }`;

  return (
    <header className="no-print sticky top-0 z-40 border-b border-zinc-800 bg-[#101014]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 text-xl font-bold">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E50914]">🎬</span>
          <span>Cine<span className="text-[#E50914]">Book</span></span>
        </Link>

        <nav className="hidden md:flex items-center gap-2">
          <NavLink to="/" end className={linkCls}>Home</NavLink>
          <NavLink to="/movies" className={linkCls}>Movies</NavLink>
          {isAuthenticated && <NavLink to="/my-bookings" className={linkCls}>My Bookings</NavLink>}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <span className="flex items-center gap-2 rounded-full border border-zinc-800 bg-[#202027] px-3.5 py-1.5 text-sm text-zinc-200">
                <User className="h-4 w-4 text-[#E50914]" />
                {user?.name}
              </span>
              <button
                onClick={handleLogout}
                className="rounded-xl border border-zinc-700 px-3.5 py-1.5 text-sm font-medium text-zinc-300 hover:border-white hover:text-white"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="rounded-xl px-4 py-2 text-sm font-medium text-zinc-300 hover:text-white">
                Login
              </Link>
              <Link to="/register" className="rounded-xl bg-[#E50914] px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">
                Register
              </Link>
            </>
          )}
        </div>

        <button onClick={() => setOpen(!open)} className="md:hidden rounded-lg p-2 text-zinc-300 hover:bg-[#202027]">
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-zinc-800 bg-[#101014] px-4 py-4 space-y-2">
          <Link to="/" onClick={() => setOpen(false)} className="block rounded-xl px-4 py-2.5 text-sm hover:bg-[#202027]">Home</Link>
          <Link to="/movies" onClick={() => setOpen(false)} className="block rounded-xl px-4 py-2.5 text-sm hover:bg-[#202027]">Movies</Link>
          {isAuthenticated && (
            <Link to="/my-bookings" onClick={() => setOpen(false)} className="block rounded-xl px-4 py-2.5 text-sm hover:bg-[#202027]">My Bookings</Link>
          )}
          <div className="pt-2 border-t border-zinc-800 flex gap-2">
            {isAuthenticated ? (
              <button onClick={handleLogout} className="w-full rounded-xl border border-zinc-700 py-2 text-sm font-semibold">
                Logout ({user?.name})
              </button>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)} className="flex-1 text-center rounded-xl border border-zinc-700 py-2 text-sm font-semibold">Login</Link>
                <Link to="/register" onClick={() => setOpen(false)} className="flex-1 text-center rounded-xl bg-[#E50914] py-2 text-sm font-semibold">Register</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
