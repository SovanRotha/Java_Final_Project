import { useEffect, useState } from 'react';
import { CheckCircle2, Home, Printer, Ticket } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { bookingsApi } from '../api/cinemaApi';
import { getErrorMessage } from '../api/client';
import Spinner, { ErrorMessage } from '../components/Spinner';
import { formatDate, formatTime } from '../utils/format';

const BARS = [2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 2, 1, 3, 1, 2, 1, 2, 3, 1, 2, 1, 3];

export default function ReceiptPage() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    bookingsApi.getById(id)
      .then(setBooking)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner label="Loading ticket..." />;
  if (error) return <ErrorMessage message={error} />;

  const confirmed = booking.status === 'CONFIRMED';

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div className="no-print text-center space-y-1.5">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-extrabold">Digital Cinema Ticket</h1>
        <p className="text-xs text-zinc-400">Show or print this pass at the theater entrance</p>
      </div>

      <div className="overflow-hidden rounded-3xl border border-white/[0.1] bg-[#202027] shadow-2xl">
        <div className="bg-gradient-to-br from-[#E50914] to-[#99060d] px-6 py-5 text-white">
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.2em] opacity-85">
            <span>CineBook Receipt</span>
            <span>{booking.hallType}</span>
          </div>
          <p className="font-mono-num mt-1 text-2xl font-extrabold tracking-wider">
            {booking.bookingCode}
          </p>
        </div>

        <div className="p-6 space-y-5 text-sm">
          <div>
            <h2 className="text-xl font-extrabold text-white">{booking.movieTitle}</h2>
            <p className="mt-0.5 text-xs text-zinc-400">{booking.cinemaName}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 rounded-2xl border border-white/[0.06] bg-[#101014]/60 p-4">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-zinc-500">Date</p>
              <p className="mt-0.5 font-semibold text-white">{formatDate(booking.showDate, true)}</p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-zinc-500">Showtime</p>
              <p className="font-mono-num mt-0.5 font-semibold text-white">
                {formatTime(booking.startTime)}
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-zinc-500">Hall</p>
              <p className="mt-0.5 font-semibold text-white">
                {booking.hallName} ({booking.hallType})
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-zinc-500">
                Seats ({booking.ticketQuantity})
              </p>
              <p className="font-mono-num mt-0.5 font-bold text-yellow-400">{booking.seatLabels}</p>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Price per ticket</span>
            <span className="font-mono-num font-semibold text-zinc-200">
              ${Number(booking.ticketPrice).toFixed(2)}
            </span>
          </div>
        </div>

        <div className="relative flex items-center px-6">
          <span className="no-print -ml-9 h-6 w-6 rounded-full bg-[#101014] border-r border-white/[0.1]" />
          <div className="flex-1 border-t-2 border-dashed border-white/[0.12]" />
          <span className="no-print -mr-9 h-6 w-6 rounded-full bg-[#101014] border-l border-white/[0.1]" />
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-zinc-500">Status</p>
              <span
                className={`mt-1 inline-block rounded-full px-3 py-0.5 text-xs font-bold ${
                  confirmed
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                    : 'bg-red-500/15 text-red-400 border border-red-500/30'
                }`}
              >
                {booking.status}
              </span>
            </div>
            <div className="text-right">
              <p className="text-[11px] uppercase tracking-wider text-zinc-500">Total Price</p>
              <p className="font-mono-num text-3xl font-extrabold text-white">
                ${Number(booking.totalPrice).toFixed(2)}
              </p>
            </div>
          </div>

          <div className="flex h-10 items-stretch justify-center gap-1 rounded-xl bg-white px-4 py-2" aria-hidden="true">
            {BARS.map((w, idx) => (
              <span key={idx} style={{ width: `${w * 3}px` }} className="bg-zinc-900 rounded-[1px]" />
            ))}
          </div>
        </div>
      </div>

      <div className="no-print flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] px-4 py-2.5 text-xs font-semibold text-zinc-200 hover:border-white/30"
        >
          <Home className="h-4 w-4" /> Home
        </Link>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] px-4 py-2.5 text-xs font-semibold text-zinc-200 hover:border-white/30"
        >
          <Printer className="h-4 w-4" /> Print Receipt
        </button>
        <Link
          to="/my-bookings"
          className="inline-flex items-center gap-2 rounded-xl bg-[#E50914] px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-[#E50914]/25 hover:bg-red-600"
        >
          <Ticket className="h-4 w-4" /> My Bookings
        </Link>
      </div>
    </div>
  );
}
