import { useEffect, useState } from 'react';
import { dashboardApi } from '../api/adminApi';
import { getErrorMessage } from '../api/client';
import BarChart from '../components/BarChart';
import Spinner from '../components/Spinner';
import StatCard from '../components/StatCard';
import { Calendar, DollarSign, Ticket } from 'lucide-react';

export default function ReportsPage() {
  const [revenue, setRevenue] = useState(null);
  const [bookings, setBookings] = useState(null);
  const [tab, setTab] = useState('daily');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([dashboardApi.revenue(), dashboardApi.bookings()])
      .then(([r, b]) => {
        setRevenue(r);
        setBookings(b);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner label="Generating reports..." />;
  if (error) return <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</div>;

  const series = revenue?.[tab] || [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-zinc-900">Revenue & Booking Reports</h2>
        <p className="text-sm text-zinc-500">Daily, monthly, and yearly revenue (excludes refunded & failed payments)</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Paid Revenue"
          value={`$${Number(revenue.totalRevenue || 0).toFixed(2)}`}
          icon={DollarSign}
        />
        <StatCard
          title="Confirmed Bookings"
          value={bookings.confirmedBookings}
          subtitle={`Out of ${bookings.totalBookings} total`}
          icon={Ticket}
          accent="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="Cancelled Bookings"
          value={bookings.cancelledBookings}
          icon={Calendar}
          accent="bg-zinc-100 text-zinc-700"
        />
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-zinc-900">Revenue Breakdown</h3>
          <div className="inline-flex rounded-xl bg-zinc-100 p-1">
            {[
              { id: 'daily', label: 'Daily' },
              { id: 'monthly', label: 'Monthly' },
              { id: 'yearly', label: 'Yearly' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-colors ${
                  tab === t.id ? 'bg-[#E50914] text-white shadow-xs' : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <BarChart data={series} emptyText={`No ${tab} revenue recorded yet.`} />

        {series.length > 0 && (
          <div className="overflow-x-auto border-t border-zinc-200 pt-4">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-zinc-500">
                <tr>
                  <th className="py-2">Period</th>
                  <th className="py-2">Paid Transactions</th>
                  <th className="py-2 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {series.map((row) => (
                  <tr key={row.period}>
                    <td className="py-2.5 font-medium text-zinc-900">{row.period}</td>
                    <td className="py-2.5 text-zinc-600">{row.paymentsCount}</td>
                    <td className="py-2.5 text-right font-semibold">${Number(row.revenue).toFixed(2)}</td>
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
