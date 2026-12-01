import { useEffect, useState } from 'react';
import { Home, Printer, Ticket } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { bookingsApi } from '../api/cinemaApi';
import { getErrorMessage } from '../api/client';
import Spinner, { ErrorMessage } from '../components/Spinner';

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

  if (loading) return <Spinner label="Loading receipt..." />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div className="overflow-hidden rounded-3xl border border-zinc-800 bg-[#202027] shadow-2xl">
        <div className="bg-[#E50914] p-6 text-center text-white">
          <p className="text-xs font-bold uppercase tracking-widest opacity-90">Cinema Booking Receipt</p>
          <h1 className="mt-1 text-2xl font-extrabold">{booking.bookingCode}</h1>
        </div>

        <div className="p-6 space-y-4 text-sm">
          <div>
            <h2 className="text-xl font-bold text-white">{booking.movieTitle}</h2>
            <p className="text-zinc-400">{booking.cinemaName}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 border-y border-zinc-800 py-4">
            <div><p className="text-xs text-zinc-400">Date</p><p className="font-semibold">{booking.showDate}</p></div>
            <div><p className="text-xs text-zinc-400">Showtime</p><p className="font-semibold">{String(booking.startTime).slice(0, 5)}</p></div>
            <div><p className="text-xs text-zinc-400">Hall</p><p className="font-semibold">{booking.hallName} ({booking.hallType})</p></div>
            <div><p className="text-xs text-zinc-400">Seats ({booking.ticketQuantity})</p><p className="font-bold text-yellow-400">{booking.seatLabels}</p></div>
            <div><p className="text-xs text-zinc-400">Ticket Price</p><p className="font-semibold">${Number(booking.ticketPrice).toFixed(2)}</p></div>
            <div>
              <p className="text-xs text-zinc-400">Status</p>
              <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${
                booking.status === 'CONFIRMED' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
              }`}>
                {booking.status}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-base font-semibold text-zinc-400">Total Price</span>
            <span className="text-3xl font-extrabold text-white">${Number(booking.totalPrice).toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className="no-print flex flex-wrap justify-center gap-3">
        <Link to="/" className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 px-4 py-2.5 text-sm font-semibold hover:border-white">
          <Home className="h-4 w-4" /> Home
        </Link>
        <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 px-4 py-2.5 text-sm font-semibold hover:border-white">
          <Printer className="h-4 w-4" /> Print Receipt
        </button>
        <Link to="/my-bookings" className="inline-flex items-center gap-2 rounded-xl bg-[#E50914] px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
          <Ticket className="h-4 w-4" /> My Bookings
        </Link>
      </div>
    </div>
  );
}
