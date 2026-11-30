import { useEffect, useState } from 'react';
import { CheckCircle2, Home, Printer, Ticket } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { bookingsApi } from '../api/cinemaApi';
import { getErrorMessage } from '../api/client';
import QrPattern from '../components/QrPattern';
import Spinner, { ErrorMessage } from '../components/Spinner';
import StepProgress from '../components/StepProgress';

export default function BookingConfirmationPage() {
  const { id } = useParams();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    bookingsApi.getById(id)
      .then(setBooking)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner label="Loading receipt..." />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <StepProgress current={8} />

      <div className="no-print text-center space-y-2">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="text-2xl font-bold">Booking Confirmed!</h1>
        <p className="text-sm text-zinc-400">Present this receipt at the theater entrance</p>
      </div>

      <div className="overflow-hidden rounded-3xl border border-zinc-800 bg-[#202027] shadow-2xl">
        <div className="bg-gradient-to-r from-[#E50914] to-rose-900 p-6 text-center text-white">
          <p className="text-xs font-semibold uppercase tracking-widest opacity-85">Cinema Booking Receipt</p>
          <h2 className="mt-1 text-2xl font-extrabold">{booking.bookingCode}</h2>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <h3 className="text-xl font-bold text-white">{booking.showtime?.movieTitle}</h3>
            <p className="text-sm text-zinc-400">
              {booking.showtime?.cinemaName} · {booking.showtime?.hallName} ({booking.showtime?.hallType})
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm border-y border-zinc-800 py-4">
            <div><p className="text-xs text-zinc-400">Date</p><p className="font-semibold">{booking.showtime?.showDate}</p></div>
            <div><p className="text-xs text-zinc-400">Showtime</p><p className="font-semibold">{String(booking.showtime?.startTime).slice(0, 5)}</p></div>
            <div><p className="text-xs text-zinc-400">Seats ({booking.ticketQuantity})</p><p className="font-semibold text-yellow-400">{booking.seats?.map((s) => s.seatLabel).join(', ')}</p></div>
            <div><p className="text-xs text-zinc-400">Ticket Price</p><p className="font-semibold">${Number(booking.ticketPrice).toFixed(2)} each</p></div>
            <div><p className="text-xs text-zinc-400">Payment Method</p><p className="font-semibold">{booking.paymentMethod}</p></div>
            <div><p className="text-xs text-zinc-400">Payment Status</p><p className="font-semibold">{booking.payment?.status}</p></div>
          </div>

          {booking.snacks?.length > 0 && (
            <div className="space-y-1.5 text-sm border-b border-zinc-800 pb-4">
              <p className="text-xs font-semibold uppercase text-zinc-400">Snacks & Drinks</p>
              {booking.snacks.map((s) => (
                <div key={s.id} className="flex justify-between">
                  <span>{s.itemName} × {s.quantity}</span>
                  <span>${Number(s.lineTotal).toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between gap-4">
            <QrPattern text={booking.bookingCode} size={112} />
            <div className="text-right space-y-2">
              <p className="text-xs uppercase tracking-wider text-zinc-400">Total Paid / Due</p>
              <p className="text-3xl font-extrabold text-white">${Number(booking.total).toFixed(2)}</p>
              <span className="inline-block rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-400">
                ✓ {booking.status}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="no-print flex flex-wrap justify-center gap-3">
        <Link to="/" className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 px-5 py-2.5 text-sm font-semibold hover:border-white">
          <Home className="h-4 w-4" /> Home
        </Link>
        <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 px-5 py-2.5 text-sm font-semibold hover:border-white">
          <Printer className="h-4 w-4" /> Print Ticket
        </button>
        <Link to="/my-bookings" className="inline-flex items-center gap-2 rounded-xl bg-[#E50914] px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
          <Ticket className="h-4 w-4" /> My Bookings
        </Link>
      </div>
    </div>
  );
}
