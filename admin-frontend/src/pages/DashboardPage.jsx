import { useEffect, useState } from 'react';
import { Clock, DollarSign, Film, Ticket, Users } from 'lucide-react';
import { dashboardApi } from '../api/adminApi';
import { getErrorMessage } from '../api/client';
import Badge from '../components/Badge';
import BarChart from '../components/BarChart';
import Spinner from '../components/Spinner';
import StatCard from '../components/StatCard';

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [revenue, setRevenue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([dashboardApi.summary(), dashboardApi.revenue()])
      .then(([s, r]) => {
        setSummary(s);
        setRevenue(r);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner label="Loading dashboard..." />;
  if (error) return <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-zinc-900">Dashboard Overview</h2>
        <p className="text-sm text-zinc-500">Live cinema statistics, revenue, and bookings</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="Total Customers"
          value={summary.totalCustomers}
          subtitle={`${summary.totalUsers} total accounts`}
          icon={Users}
          accent="bg-blue-50 text-blue-600"
        />
        <StatCard
          title="Total Movies"
          value={summary.totalMovies}
          subtitle={`${summary.totalCinemas} cinemas · ${summary.totalHalls} halls`}
          icon={Film}
          accent="bg-purple-50 text-purple-600"
        />
        <StatCard
          title="Total Bookings"
          value={summary.totalBookings}
          subtitle={`${summary.confirmedBookings} confirmed · ${summary.cancelledBookings} cancelled`}
          icon={Ticket}
          accent="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="Total Revenue"
          value={`$${Number(summary.totalRevenue || 0).toFixed(2)}`}
          subtitle="Paid transactions only"
          icon={DollarSign}
          accent="bg-red-50 text-[#E50914]"
        />
        <StatCard
          title="Pending Payments"
          value={summary.pendingPayments}
          subtitle="Awaiting cash or settlement"
          icon={Clock}
          accent="bg-amber-50 text-amber-600"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
          <h3 className="mb-4 text-base font-semibold text-zinc-900">Daily Revenue</h3>
          <BarChart data={revenue?.daily || []} emptyText="No paid transactions recorded yet." />
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
          <h3 className="mb-4 text-base font-semibold text-zinc-900">Popular Movies</h3>
          {summary.popularMovies.length === 0 ? (
            <p className="py-10 text-center text-sm text-zinc-500">No confirmed ticket sales yet.</p>
          ) : (
            <div className="space-y-3">
              {summary.popularMovies.map((m, idx) => (
                <div key={m.movieId} className="flex items-center justify-between rounded-xl border border-zinc-100 bg-zinc-50 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E50914] text-xs font-bold text-white">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-zinc-900">{m.title}</p>
                      <p className="text-xs text-zinc-500">
                        {m.bookingsCount} bookings · {m.ticketsSold} tickets
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-zinc-900">
                    ${Number(m.revenue || 0).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
        <h3 className="mb-4 text-base font-semibold text-zinc-900">Recent Bookings</h3>
        {summary.recentBookings.length === 0 ? (
          <p className="py-8 text-center text-sm text-zinc-500">No bookings yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200 text-xs uppercase text-zinc-500">
                <tr>
                  <th className="py-2.5 pr-4">Code</th>
                  <th className="py-2.5 pr-4">Customer</th>
                  <th className="py-2.5 pr-4">Movie</th>
                  <th className="py-2.5 pr-4">Seats</th>
                  <th className="py-2.5 pr-4">Total</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {summary.recentBookings.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 pr-4 font-semibold text-zinc-900">{b.bookingCode}</td>
                    <td className="py-3 pr-4">{b.userName}</td>
                    <td className="py-3 pr-4">{b.showtime?.movieTitle}</td>
                    <td className="py-3 pr-4">{b.seats?.map((s) => s.seatLabel).join(', ')}</td>
                    <td className="py-3 pr-4 font-semibold">${Number(b.total).toFixed(2)}</td>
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
