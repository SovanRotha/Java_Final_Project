import {
  Activity,
  Armchair,
  BarChart3,
  Building2,
  CalendarClock,
  CreditCard,
  DoorOpen,
  Film,
  LayoutDashboard,
  Popcorn,
  Ticket,
  UserCog,
  Users,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';

const LINKS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/movies', label: 'Movies', icon: Film },
  { to: '/cinemas', label: 'Cinemas', icon: Building2 },
  { to: '/halls', label: 'Halls', icon: DoorOpen },
  { to: '/seats', label: 'Seats', icon: Armchair },
  { to: '/showtimes', label: 'Showtimes', icon: CalendarClock },
  { to: '/snacks', label: 'Snacks & Drinks', icon: Popcorn },
  { to: '/customers', label: 'Customers', icon: Users },
  { to: '/bookings', label: 'Bookings', icon: Ticket },
  { to: '/payments', label: 'Payments', icon: CreditCard },
  { to: '/reports', label: 'Revenue Reports', icon: BarChart3 },
  { to: '/logs', label: 'Activity Logs', icon: Activity },
  { to: '/profile', label: 'Admin Profile', icon: UserCog },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && (
        <div onClick={onClose} className="fixed inset-0 z-30 bg-black/50 lg:hidden" />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-[#101014] text-zinc-300 border-r border-zinc-800 transition-transform lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E50914] text-white font-bold">
              🎬
            </span>
            <div>
              <p className="text-base font-bold text-white leading-tight">
                Cine<span className="text-[#E50914]">Book</span>
              </p>
              <p className="text-[11px] text-zinc-400">Admin Console</p>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-zinc-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#E50914] text-white shadow-sm'
                      : 'text-zinc-400 hover:bg-[#202027] hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-zinc-800 p-3">
          <a
            href="/customer/"
            className="flex items-center justify-center rounded-xl border border-zinc-700 px-3 py-2 text-xs font-semibold text-zinc-300 hover:border-white hover:text-white"
          >
            Open Customer Portal →
          </a>
        </div>
      </aside>
    </>
  );
}
