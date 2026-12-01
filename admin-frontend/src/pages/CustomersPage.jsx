import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { customersApi } from '../api/adminApi';
import { getErrorMessage } from '../api/client';
import Spinner from '../components/Spinner';
import { useToast } from '../context/ToastContext';

export default function CustomersPage() {
  const toast = useToast();
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    customersApi.list()
      .then(setCustomers)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
    );
  }, [customers, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.07] pb-5">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">Registered Customers</h2>
          <p className="mt-0.5 text-sm text-zinc-400">
            {customers.length} customer account{customers.length === 1 ? '' : 's'} registered
          </p>
        </div>

        <div className="relative">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-zinc-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email..."
            className="w-56 rounded-xl border border-white/[0.1] bg-[#202027] py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-[#E50914]"
          />
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#202027]/60 p-12 text-center text-zinc-400">
          {customers.length === 0 ? 'No customers registered yet.' : 'No customers match your search.'}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#202027]/90">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/[0.07] bg-white/[0.02] text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              <tr>
                <th className="px-5 py-3.5">ID</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {filtered.map((c) => (
                <tr key={c.id} className="transition-colors hover:bg-white/[0.03]">
                  <td className="font-mono-num px-5 py-3.5 text-zinc-500">#{c.id}</td>
                  <td className="px-5 py-3.5 font-bold text-white">{c.name}</td>
                  <td className="px-5 py-3.5 text-zinc-300">{c.email}</td>
                  <td className="font-mono-num px-5 py-3.5 text-zinc-400">
                    {new Date(c.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
