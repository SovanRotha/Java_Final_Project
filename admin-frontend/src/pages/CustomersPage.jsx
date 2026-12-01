import { useEffect, useState } from 'react';
import { customersApi } from '../api/adminApi';
import { getErrorMessage } from '../api/client';
import Spinner from '../components/Spinner';
import { useToast } from '../context/ToastContext';

export default function CustomersPage() {
  const toast = useToast();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    customersApi.list()
      .then(setCustomers)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Registered Customers</h2>
        <p className="text-sm text-zinc-400">List of customer accounts registered in the system</p>
      </div>

      {loading ? (
        <Spinner />
      ) : customers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-[#202027] p-12 text-center text-zinc-400">
          No customers registered yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-[#202027]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-800 text-xs uppercase text-zinc-400">
              <tr>
                <th className="px-5 py-3.5">ID</th>
                <th className="px-5 py-3.5">Name</th>
                <th className="px-5 py-3.5">Email</th>
                <th className="px-5 py-3.5">Joined Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-zinc-800/40">
                  <td className="px-5 py-3.5 text-zinc-400">#{c.id}</td>
                  <td className="px-5 py-3.5 font-semibold text-white">{c.name}</td>
                  <td className="px-5 py-3.5 text-zinc-300">{c.email}</td>
                  <td className="px-5 py-3.5 text-zinc-400">{new Date(c.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
