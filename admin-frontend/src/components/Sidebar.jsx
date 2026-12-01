import { ArrowUpRight, Building2, CalendarClock, Clapperboard, Film, LayoutDashboard, Ticket, Users, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const LINKS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/movies', label: 'Movies', icon: Film },
  { to: '/cinemas', label: 'Cinemas & Halls', icon: Building2 },
  { to: '/showtimes', label: 'Showtimes', icon: CalendarClock },
  { to: '/bookings', label: 'Bookings', icon: Ticket },
  { to: '/customers', label: 'Customers', icon: Users },
];

export default function Sidebar({ open, onClose }) {
  return (
    <>
      {open && <div onClick={onClose} className="fixed inset-0 z-30 bg-black/65 backdrop-blur-xs lg:hidden" />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-[#141419] text-zinc-300 border-r border-white/[0.07] transition-transform lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between px-5 border-b border-white/[0.07]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E50914] text-white shadow-lg shadow-[#E50914]/25">
              <Clapperboard className="h-4 w-4" />
            </span>
            <div>
              <p className="text-base font-extrabold text-white leading-tight tracking-tight">
                Cine<span className="text-[#E50914]">Book</span>
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">Admin Console</p>
            </div>
          </div>
          <button onClick={onClose} className="lg:hidden text-zinc-400 hover:text-white">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          <p className="px-3.5 pt-2 pb-1.5 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
            Management
          </p>
          {LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[#E50914] text-white shadow-md shadow-[#E50914]/25'
                      : 'text-zinc-400 hover:bg-white/[0.05] hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-white/[0.07] p-3">
          <a
            href="/customer/"
            className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#202027]/70 px-3.5 py-2.5 text-xs font-semibold text-zinc-300 transition-colors hover:border-white/25 hover:text-white"
          >
            <span>Customer Portal</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#E50914]" />
          </a>
        </div>
      </aside>
    </>
  );
}
