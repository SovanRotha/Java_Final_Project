import { useEffect, useState } from 'react';
import { ArrowRight, Building2, CalendarClock, DollarSign, Film, Ticket, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { bookingsApi, dashboardApi } from '../api/adminApi';
import { getErrorMessage } from '../api/client';
import Badge from '../components/Badge';
import Spinner from '../components/Spinner';
import StatCard from '../components/StatCard';

const SHORTCUTS = [
  { to: '/movies', title: 'Manage Movies', desc: 'Add or update movie catalog & statuses', icon: Film },
  { to: '/cinemas', title: 'Cinemas & Halls', desc: 'Configure branches and 2D / 3D / VIP halls', icon: Building2 },
  { to: '/showtimes', title: 'Schedule Showtimes', desc: 'Assign movies to halls, dates, and times', icon: CalendarClock },
  { to: '/bookings', title: 'Customer Bookings', desc: 'Inspect ticket receipts or cancel reservations', icon: Ticket },
];

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([dashboardApi.summary(), bookingsApi.list()])
      .then(([s, b]) => {
        setStats(s);
        setRecentBookings(b.slice(0, 5));
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner label="Loading dashboard..." />;
  if (error) return <div className="rounded-xl bg-red-950/60 border border-red-800 p-4 text-sm text-red-200">{error}</div>;

  return (
    <div className="space-y-8">
      <div className="border-b border-white/[0.07] pb-5">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#E50914]">Overview</p>
        <h2 className="mt-1 text-2xl font-extrabold tracking-tight">Cinema Dashboard</h2>
        <p className="mt-0.5 text-sm text-zinc-400">Live summary of movies, registered customers, bookings, and confirmed revenue</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Movies" value={stats.totalMovies} subtitle="Catalog titles" icon={Film} />
        <StatCard title="Total Customers" value={stats.totalCustomers} subtitle="Registered users" icon={Users} />
        <StatCard title="Total Bookings" value={stats.totalBookings} subtitle="All reservations" icon={Ticket} />
        <StatCard
          title="Total Revenue"
          value={`$${Number(stats.totalRevenue || 0).toFixed(2)}`}
          subtitle="Confirmed tickets"
          icon={DollarSign}
        />
      </div>

      <div className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">Quick Navigation</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {SHORTCUTS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="group flex items-center justify-between rounded-2xl border border-white/[0.08] bg-[#202027]/80 p-5 transition-all hover:border-[#E50914]/60 hover:bg-[#202027]"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#101014] text-[#E50914] border border-white/[0.06]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white group-hover:text-[#E50914] transition-colors">
                      {item.title}
                    </p>
                    <p className="text-xs text-zinc-400">{item.desc}</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-zinc-500 transition-transform group-hover:translate-x-1 group-hover:text-white" />
              </Link>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-white/[0.08] bg-[#202027]/90 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">Latest Bookings</h3>
          <Link to="/bookings" className="text-xs font-semibold text-[#E50914] hover:underline">
            View all →
          </Link>
        </div>

        {recentBookings.length === 0 ? (
          <p className="py-6 text-center text-xs text-zinc-500">No ticket bookings recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/[0.07] text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                <tr>
                  <th className="pb-2.5 pr-4">Code</th>
                  <th className="pb-2.5 pr-4">Customer</th>
                  <th className="pb-2.5 pr-4">Movie</th>
                  <th className="pb-2.5 pr-4">Seats</th>
                  <th className="pb-2.5 pr-4">Total</th>
                  <th className="pb-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {recentBookings.map((b) => (
                  <tr key={b.id}>
                    <td className="font-mono-num py-3 pr-4 font-bold text-[#E50914]">{b.bookingCode}</td>
                    <td className="py-3 pr-4 text-zinc-200">{b.userName}</td>
                    <td className="py-3 pr-4 text-zinc-300">{b.movieTitle}</td>
                    <td className="font-mono-num py-3 pr-4 text-yellow-400 font-semibold">{b.seatLabels}</td>
                    <td className="font-mono-num py-3 pr-4 font-bold text-white">${Number(b.totalPrice).toFixed(2)}</td>
                    <td className="py-3"><Badge value={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
