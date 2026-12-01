import { LogOut, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const initial = user?.name ? user.name.trim().charAt(0).toUpperCase() : 'A';

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-white/[0.07] bg-[#101014]/85 px-6 backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-xl border border-white/[0.08] bg-[#202027] p-2 text-zinc-300 hover:text-white lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <span className="hidden sm:inline-flex items-center gap-2 text-xs font-medium text-zinc-400">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          Cinema Booking Management System
        </span>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2.5 rounded-full border border-white/[0.08] bg-[#202027] pl-1.5 pr-3.5 py-1">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E50914] text-xs font-bold text-white">
            {initial}
          </span>
          <div className="text-left leading-tight">
            <p className="text-xs font-semibold text-white">{user?.name}</p>
            <p className="text-[10px] text-zinc-400">{user?.email}</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 rounded-xl border border-white/[0.1] px-3 py-1.5 text-xs font-semibold text-zinc-300 transition-colors hover:border-white/30 hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </header>
  );
}
