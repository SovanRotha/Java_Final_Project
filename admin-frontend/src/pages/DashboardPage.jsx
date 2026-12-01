import { useEffect, useState } from 'react';
import { DollarSign, Film, Ticket, Users } from 'lucide-react';
import { dashboardApi } from '../api/adminApi';
import { getErrorMessage } from '../api/client';
import Spinner from '../components/Spinner';
import StatCard from '../components/StatCard';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    dashboardApi.summary()
      .then(setStats)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner label="Loading dashboard..." />;
  if (error) return <div className="rounded-xl bg-red-950/60 border border-red-800 p-4 text-sm text-red-200">{error}</div>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Dashboard</h2>
        <p className="text-sm text-zinc-400">Overview of movies, customers, bookings, and confirmed revenue</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Movies" value={stats.totalMovies} icon={Film} />
        <StatCard title="Total Customers" value={stats.totalCustomers} icon={Users} />
        <StatCard title="Total Bookings" value={stats.totalBookings} icon={Ticket} />
        <StatCard title="Total Revenue" value={`$${Number(stats.totalRevenue || 0).toFixed(2)}`} icon={DollarSign} />
      </div>
    </div>
  );
}
