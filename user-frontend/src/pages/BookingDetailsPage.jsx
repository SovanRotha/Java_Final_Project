import { useEffect, useState } from 'react';
import { ArrowLeft, CreditCard, Printer, XCircle } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { bookingsApi, paymentsApi } from '../api/cinemaApi';
import { getErrorMessage } from '../api/client';
import ConfirmDialog from '../components/ConfirmDialog';
import QrPattern from '../components/QrPattern';
import Spinner, { ErrorMessage } from '../components/Spinner';
import { useToast } from '../context/ToastContext';

export default function BookingDetailsPage() {
  const { id } = useParams();
  const toast = useToast();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelOpen, setCancelOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = () => {
    setLoading(true);
    bookingsApi.getById(id)
      .then(setBooking)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]);

  const handleCancel = async () => {
    setBusy(true);
    try {
      const updated = await bookingsApi.cancel(booking.id);
      setBooking(updated);
      setCancelOpen(false);
      toast.success('Booking cancelled and seats released.');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handlePayNow = async () => {
    setBusy(true);
    try {
      await paymentsApi.pay({ bookingId: booking.id, paymentMethod: 'CARD', simulateSuccess: true });
      toast.success('Payment completed!');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Spinner />;
  if (error) return <ErrorMessage message={error} />;

  const showtimeDt = new Date(`${booking.showtime?.showDate}T${booking.showtime?.startTime}`);
  const canCancel = booking.status === 'CONFIRMED' && showtimeDt > new Date();
  const canPay = booking.status === 'CONFIRMED' && (booking.payment?.status === 'PENDING' || booking.payment?.status === 'FAILED');

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link to="/my-bookings" className="no-print inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white">
        <ArrowLeft className="h-4 w-4" /> Back to My Bookings
      </Link>

      <div className="overflow-hidden rounded-3xl border border-zinc-800 bg-[#202027]">
        <div className="bg-gradient-to-r from-[#E50914] to-rose-950 p-6 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest opacity-80">Booking Code</p>
            <h1 className="text-2xl font-extrabold">{booking.bookingCode}</h1>
          </div>
          <span className={`rounded-full px-3.5 py-1 text-xs font-bold ${booking.status === 'CONFIRMED' ? 'bg-black/30 text-emerald-300' : 'bg-black/40 text-red-200'}`}>
            {booking.status}
          </span>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <h2 className="text-xl font-bold">{booking.showtime?.movieTitle}</h2>
            <p className="text-sm text-zinc-400">
              {booking.showtime?.cinemaName} · {booking.showtime?.hallName} ({booking.showtime?.hallType})
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm border-y border-zinc-800 py-4">
            <div><p className="text-xs text-zinc-400">Date</p><p className="font-semibold">{booking.showtime?.showDate}</p></div>
            <div><p className="text-xs text-zinc-400">Time</p><p className="font-semibold">{String(booking.showtime?.startTime).slice(0, 5)}</p></div>
            <div><p className="text-xs text-zinc-400">Seats ({booking.ticketQuantity})</p><p className="font-semibold text-yellow-400">{booking.seats?.map((s) => s.seatLabel).join(', ')}</p></div>
            <div><p className="text-xs text-zinc-400">Ticket Subtotal</p><p className="font-semibold">${Number(booking.ticketTotal).toFixed(2)}</p></div>
            <div><p className="text-xs text-zinc-400">Payment Method</p><p className="font-semibold">{booking.paymentMethod}</p></div>
            <div><p className="text-xs text-zinc-400">Payment Status</p><p className="font-semibold">{booking.payment?.status} {booking.payment?.transactionReference ? `(${booking.payment.transactionReference})` : ''}</p></div>
          </div>

          {booking.snacks?.length > 0 && (
            <div className="space-y-1.5 text-sm border-b border-zinc-800 pb-4">
              <p className="text-xs font-semibold uppercase text-zinc-400">Snacks & Drinks (${Number(booking.snackTotal).toFixed(2)})</p>
              {booking.snacks.map((s) => (
                <div key={s.id} className="flex justify-between">
                  <span>{s.itemName} × {s.quantity}</span>
                  <span>${Number(s.lineTotal).toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between">
            <QrPattern text={booking.bookingCode} size={100} />
            <div className="text-right">
              <p className="text-xs text-zinc-400">Total Amount</p>
              <p className="text-3xl font-extrabold text-white">${Number(booking.total).toFixed(2)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="no-print flex flex-wrap justify-end gap-3">
        <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 px-4 py-2.5 text-sm font-semibold hover:border-white">
          <Printer className="h-4 w-4" /> Print
        </button>
        {canPay && (
          <button onClick={handlePayNow} disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500">
            <CreditCard className="h-4 w-4" /> Pay Now (${Number(booking.total).toFixed(2)})
          </button>
        )}
        {canCancel && (
          <button onClick={() => setCancelOpen(true)} disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-[#E50914] px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
            <XCircle className="h-4 w-4" /> Cancel Booking
          </button>
        )}
      </div>

      <ConfirmDialog
        open={cancelOpen}
        title="Cancel Booking?"
        message={`Cancel ${booking.bookingCode}? Your seats will be released and any paid amount will be refunded.`}
        confirmLabel="Yes, Cancel Booking"
        loading={busy}
        onConfirm={handleCancel}
        onCancel={() => setCancelOpen(false)}
      />
    </div>
  );
}
