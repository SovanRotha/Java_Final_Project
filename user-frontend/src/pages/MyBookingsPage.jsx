import { useEffect, useState } from 'react';
import { Calendar, MapPin, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { bookingsApi } from '../api/cinemaApi';
import { getErrorMessage } from '../api/client';
import ConfirmDialog from '../components/ConfirmDialog';
import Spinner, { ErrorMessage } from '../components/Spinner';
import { useToast } from '../context/ToastContext';

export default function MyBookingsPage() {
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    setLoading(true);
    bookingsApi.myBookings()
      .then(setBookings)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleCancel = async () => {
    setBusy(true);
    try {
      await bookingsApi.cancel(cancelTarget.id);
      toast.success('Booking cancelled and seats released.');
      setCancelTarget(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">My Bookings</h1>
          <p className="text-sm text-zinc-400">Your booking history and digital receipts</p>
        </div>
        <Link to="/movies" className="rounded-xl bg-[#E50914] px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
          Book Ticket
        </Link>
      </div>

      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorMessage message={error} onRetry={load} />
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-[#202027] p-14 text-center space-y-4">
          <Ticket className="mx-auto h-12 w-12 text-zinc-600" />
          <p className="text-lg font-semibold">No bookings yet</p>
          <Link to="/movies" className="inline-block rounded-xl bg-[#E50914] px-5 py-2.5 text-sm font-semibold text-white">
            Browse Movies
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const isFuture = new Date(`${b.showDate}T${b.startTime}`) > new Date();
            const canCancel = b.status === 'CONFIRMED' && isFuture;

            return (
              <div key={b.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-800 bg-[#202027] p-5">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-bold text-[#E50914]">{b.bookingCode}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      b.status === 'CONFIRMED' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                    }`}>
                      {b.status}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold">{b.movieTitle}</h3>
                  <p className="flex flex-wrap gap-4 text-xs text-zinc-400">
                    <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {b.cinemaName} · {b.hallName} ({b.hallType})</span>
                    <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {b.showDate} {String(b.startTime).slice(0, 5)}</span>
                  </p>
                  <p className="text-xs text-zinc-300">
                    Seats: <strong className="text-yellow-400">{b.seatLabels}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xl font-extrabold text-white mr-2">${Number(b.totalPrice).toFixed(2)}</span>
                  <Link
                    to={`/receipt/${b.id}`}
                    className="rounded-xl border border-zinc-700 px-4 py-2 text-xs font-semibold hover:border-white"
                  >
                    View Receipt
                  </Link>
                  {canCancel && (
                    <button
                      onClick={() => setCancelTarget(b)}
                      className="rounded-xl bg-[#E50914] px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel Booking?"
        message={`Cancel booking ${cancelTarget?.bookingCode}? Your seats (${cancelTarget?.seatLabels}) will be released.`}
        confirmLabel="Yes, Cancel"
        loading={busy}
        onConfirm={handleCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
