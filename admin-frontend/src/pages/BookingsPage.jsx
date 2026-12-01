import { useEffect, useMemo, useState } from 'react';
import { Eye, Search } from 'lucide-react';
import { bookingsApi } from '../api/adminApi';
import { getErrorMessage } from '../api/client';
import Badge from '../components/Badge';
import ConfirmDialog from '../components/ConfirmDialog';
import Modal from '../components/Modal';
import Spinner from '../components/Spinner';
import { useToast } from '../context/ToastContext';

export default function BookingsPage() {
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  const load = () => {
    setLoading(true);
    bookingsApi.list()
      .then(setBookings)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'ALL' && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.bookingCode.toLowerCase().includes(q) ||
        b.userName.toLowerCase().includes(q) ||
        b.userEmail.toLowerCase().includes(q) ||
        b.movieTitle.toLowerCase().includes(q)
      );
    });
  }, [bookings, search, statusFilter]);

  const handleCancel = async () => {
    try {
      await bookingsApi.cancel(cancelTarget.id);
      toast.success(`Booking ${cancelTarget.bookingCode} cancelled`);
      setCancelTarget(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
      setCancelTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.07] pb-5">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">Bookings</h2>
          <p className="mt-0.5 text-sm text-zinc-400">
            Inspect customer ticket reservations and cancel bookings ({bookings.length} total)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#202027] p-1">
            {['ALL', 'CONFIRMED', 'CANCELLED'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  statusFilter === st ? 'bg-[#E50914] text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {st === 'ALL' ? 'All' : st.charAt(0) + st.slice(1).toLowerCase()}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-zinc-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search code or customer..."
              className="w-56 rounded-xl border border-white/[0.1] bg-[#202027] py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-[#E50914]"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#202027]/60 p-12 text-center text-zinc-400">
          {bookings.length === 0 ? 'No bookings recorded yet.' : 'No bookings match your filter.'}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#202027]/90">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/[0.07] bg-white/[0.02] text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              <tr>
                <th className="px-5 py-3.5">Booking ID</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Movie</th>
                <th className="px-5 py-3.5">Seats</th>
                <th className="px-5 py-3.5">Total</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {filtered.map((b) => (
                <tr key={b.id} className="transition-colors hover:bg-white/[0.03]">
                  <td className="font-mono-num px-5 py-3.5 font-bold text-[#E50914]">{b.bookingCode}</td>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-white">{b.userName}</p>
                    <p className="text-xs text-zinc-400">{b.userEmail}</p>
                  </td>
                  <td className="px-5 py-3.5 text-zinc-200">{b.movieTitle}</td>
                  <td className="font-mono-num px-5 py-3.5 font-bold text-yellow-400">{b.seatLabels}</td>
                  <td className="font-mono-num px-5 py-3.5 font-bold text-white">${Number(b.totalPrice).toFixed(2)}</td>
                  <td className="px-5 py-3.5"><Badge value={b.status} /></td>
                  <td className="px-5 py-3.5">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => setDetail(b)} className="rounded-lg border border-white/[0.1] p-1.5 text-zinc-300 hover:border-white/30 hover:text-white" title="View details">
                        <Eye className="h-4 w-4" />
                      </button>
                      {b.status === 'CONFIRMED' && (
                        <button
                          onClick={() => setCancelTarget(b)}
                          className="rounded-lg bg-[#E50914] px-3 py-1 text-xs font-bold text-white hover:bg-red-600"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={Boolean(detail)} title={`Booking Details (${detail?.bookingCode})`} onClose={() => setDetail(null)}>
        {detail && (
          <div className="space-y-3 text-sm divide-y divide-white/[0.07]">
            <div className="flex justify-between pb-2"><span className="text-zinc-400">Customer</span><span className="font-semibold">{detail.userName} ({detail.userEmail})</span></div>
            <div className="flex justify-between py-2"><span className="text-zinc-400">Movie</span><span className="font-semibold">{detail.movieTitle}</span></div>
            <div className="flex justify-between py-2"><span className="text-zinc-400">Cinema & Hall</span><span>{detail.cinemaName} · {detail.hallName} ({detail.hallType})</span></div>
            <div className="flex justify-between py-2"><span className="text-zinc-400">Showtime</span><span className="font-mono-num">{detail.showDate} · {String(detail.startTime).slice(0, 5)}</span></div>
            <div className="flex justify-between py-2"><span className="text-zinc-400">Seats ({detail.ticketQuantity})</span><span className="font-mono-num font-bold text-yellow-400">{detail.seatLabels}</span></div>
            <div className="flex justify-between py-2"><span className="text-zinc-400">Status</span><Badge value={detail.status} /></div>
            <div className="flex justify-between pt-3 text-base font-bold"><span>Total Price</span><span className="font-mono-num text-[#E50914]">${Number(detail.totalPrice).toFixed(2)}</span></div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel Booking?"
        message={`Cancel ${cancelTarget?.bookingCode}? Seats (${cancelTarget?.seatLabels}) will be released immediately.`}
        confirmLabel="Yes, Cancel"
        onConfirm={handleCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
