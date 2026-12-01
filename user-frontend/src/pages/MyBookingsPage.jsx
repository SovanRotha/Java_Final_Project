import { useEffect, useMemo, useState } from 'react';
import { Calendar, MapPin, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { bookingsApi } from '../api/cinemaApi';
import { getErrorMessage } from '../api/client';
import ConfirmDialog from '../components/ConfirmDialog';
import { MoviePoster } from '../components/MovieCard';
import Spinner, { ErrorMessage } from '../components/Spinner';
import { useToast } from '../context/ToastContext';
import { formatDate, formatTime } from '../utils/format';

export default function MyBookingsPage() {
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('ALL');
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

  const filtered = useMemo(() => {
    if (statusFilter === 'ALL') return bookings;
    return bookings.filter((b) => b.status === statusFilter);
  }, [bookings, statusFilter]);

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
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.07] pb-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">My Bookings</h1>
          <p className="mt-1 text-sm text-zinc-400">Your reserved tickets and digital receipts</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {bookings.length > 0 && (
            <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#202027] p-1">
              {['ALL', 'CONFIRMED', 'CANCELLED'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${statusFilter === st ? 'bg-[#E50914] text-white' : 'text-zinc-400 hover:text-white'
                    }`}
                >
                  {st === 'ALL' ? `All (${bookings.length})` : st.charAt(0) + st.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          )}
          <Link
            to="/movies"
            className="rounded-xl bg-[#E50914] px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-[#E50914]/25 hover:bg-red-600"
          >
            + Book Ticket
          </Link>
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorMessage message={error} onRetry={load} />
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-white/[0.12] bg-[#202027]/60 p-14 text-center space-y-4">
          <Ticket className="mx-auto h-11 w-11 text-zinc-600" />
          <p className="text-lg font-bold">
            {bookings.length === 0 ? 'No tickets booked yet' : `No ${statusFilter.toLowerCase()} bookings`}
          </p>
          <p className="text-sm text-zinc-400">Explore current movies to reserve seats.</p>
          <Link to="/movies" className="inline-block rounded-xl bg-[#E50914] px-5 py-2.5 text-xs font-bold text-white">
            Browse Movies
          </Link>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filtered.map((b) => {
            const isFuture = new Date(`${b.showDate}T${b.startTime}`) > new Date();
            const canCancel = b.status === 'CONFIRMED' && isFuture;

            return (
              <div
                key={b.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#202027]/90 p-5 transition-colors hover:border-white/[0.16]"
              >
                <div className="flex items-center gap-4">
                  <div className="hidden sm:block h-24 w-16 shrink-0 overflow-hidden rounded-xl border border-white/10">
                    <MoviePoster
                      movie={{ id: b.id, title: b.movieTitle, posterUrl: b.moviePosterUrl }}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono-num rounded-md bg-[#101014] px-2.5 py-0.5 text-xs font-bold text-[#E50914] border border-white/[0.06]">
                        {b.bookingCode}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${b.status === 'CONFIRMED'
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : 'bg-red-500/15 text-red-400'
                          }`}
                      >
                        {b.status}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-white">{b.movieTitle}</h3>

                    <p className="flex flex-wrap gap-4 text-xs text-zinc-400">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#E50914]" /> {b.cinemaName} · {b.hallName} ({b.hallType})
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-[#E50914]" /> {formatDate(b.showDate, true)} · {formatTime(b.startTime)}
                      </span>
                    </p>

                    <p className="text-xs text-zinc-300">
                      Seats: <strong className="font-mono-num text-yellow-400">{b.seatLabels}</strong>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="font-mono-num text-xl font-extrabold text-white mr-2">
                    ${Number(b.totalPrice).toFixed(2)}
                  </span>
                  <Link
                    to={`/receipt/${b.id}`}
                    className="rounded-xl border border-white/[0.12] px-4 py-2 text-xs font-semibold text-zinc-200 transition-colors hover:border-white/35 hover:text-white"
                  >
                    Receipt
                  </Link>
                  {canCancel && (
                    <button
                      type="button"
                      onClick={() => setCancelTarget(b)}
                      className="rounded-xl bg-[#E50914]/15 border border-[#E50914]/40 px-3.5 py-2 text-xs font-semibold text-[#ff5a63] transition-colors hover:bg-[#E50914] hover:text-white"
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
        message={`Cancel booking ${cancelTarget?.bookingCode}? Seats (${cancelTarget?.seatLabels}) will be released immediately.`}
        confirmLabel="Yes, Cancel"
        loading={busy}
        onConfirm={handleCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
