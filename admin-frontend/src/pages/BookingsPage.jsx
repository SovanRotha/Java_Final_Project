import { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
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

  const handleCancel = async () => {
    try {
      await bookingsApi.cancel(cancelTarget.id);
      toast.success(`Booking ${cancelTarget.bookingCode} cancelled`);
      setCancelTarget(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Booking Management</h2>
        <p className="text-sm text-zinc-400">View all customer bookings, inspect details, and cancel bookings</p>
      </div>

      {loading ? (
        <Spinner />
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-[#202027] p-12 text-center text-zinc-400">
          No bookings recorded yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-[#202027]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-800 text-xs uppercase text-zinc-400">
              <tr>
                <th className="px-5 py-3.5">Booking ID</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Movie</th>
                <th className="px-5 py-3.5">Seats</th>
                <th className="px-5 py-3.5">Total</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {bookings.map((b) => (
                <tr key={b.id} className="hover:bg-zinc-800/40">
                  <td className="px-5 py-3.5 font-bold text-[#E50914]">{b.bookingCode}</td>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-white">{b.userName}</p>
                    <p className="text-xs text-zinc-400">{b.userEmail}</p>
                  </td>
                  <td className="px-5 py-3.5 text-zinc-200">{b.movieTitle}</td>
                  <td className="px-5 py-3.5 font-semibold text-yellow-400">{b.seatLabels}</td>
                  <td className="px-5 py-3.5 font-semibold text-white">${Number(b.totalPrice).toFixed(2)}</td>
                  <td className="px-5 py-3.5"><Badge value={b.status} /></td>
                  <td className="px-5 py-3.5">
                    <div className="flex gap-2">
                      <button onClick={() => setDetail(b)} className="rounded-lg border border-zinc-700 p-1.5 text-zinc-300 hover:border-white" title="View details">
                        <Eye className="h-4 w-4" />
                      </button>
                      {b.status === 'CONFIRMED' && (
                        <button
                          onClick={() => setCancelTarget(b)}
                          className="rounded-lg bg-[#E50914] px-3 py-1 text-xs font-semibold text-white hover:bg-red-700"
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
          <div className="space-y-3 text-sm divide-y divide-zinc-800">
            <div className="flex justify-between pb-2"><span className="text-zinc-400">Customer</span><span className="font-semibold">{detail.userName} ({detail.userEmail})</span></div>
            <div className="flex justify-between py-2"><span className="text-zinc-400">Movie</span><span className="font-semibold">{detail.movieTitle}</span></div>
            <div className="flex justify-between py-2"><span className="text-zinc-400">Cinema & Hall</span><span>{detail.cinemaName} · {detail.hallName} ({detail.hallType})</span></div>
            <div className="flex justify-between py-2"><span className="text-zinc-400">Showtime</span><span>{detail.showDate} {String(detail.startTime).slice(0, 5)}</span></div>
            <div className="flex justify-between py-2"><span className="text-zinc-400">Seats ({detail.ticketQuantity})</span><span className="font-bold text-yellow-400">{detail.seatLabels}</span></div>
            <div className="flex justify-between py-2"><span className="text-zinc-400">Status</span><Badge value={detail.status} /></div>
            <div className="flex justify-between pt-3 text-base font-bold"><span>Total Price</span><span className="text-[#E50914]">${Number(detail.totalPrice).toFixed(2)}</span></div>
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
