import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { bookingsApi } from '../api/cinemaApi';
import { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useBooking } from '../context/BookingContext';
import { useToast } from '../context/ToastContext';

export default function BookingSummaryPage() {
  const { draft, ticketPrice, totalPrice, resetDraft } = useBooking();
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  if (!draft.movie || !draft.showtime || draft.seats.length === 0) {
    return <Navigate to="/movies" replace />;
  }
  if (!isAuthenticated) {
    return <Navigate to="/login?redirect=/book/summary" replace />;
  }

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      const created = await bookingsApi.create({
        showtimeId: draft.showtime.id,
        seatIds: draft.seats.map((s) => s.seatId),
      });
      resetDraft();
      toast.success(`Booking ${created.bookingCode} confirmed!`);
      navigate(`/receipt/${created.id}`, { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
      if (err.response?.status === 409) {
        navigate(`/book/${draft.movie.id}`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    resetDraft();
    toast.info('Booking cancelled.');
    navigate('/');
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Booking Summary</h1>
        <p className="text-sm text-zinc-400">Review your booking details before confirming</p>
      </div>

      <div className="rounded-3xl border border-zinc-800 bg-[#202027] p-6 sm:p-8 space-y-4">
        <div className="space-y-3 text-sm divide-y divide-zinc-800">
          <div className="flex justify-between pb-3"><span className="text-zinc-400">Movie Name</span><span className="font-bold">{draft.movie.title}</span></div>
          <div className="flex justify-between py-3"><span className="text-zinc-400">Cinema</span><span className="font-semibold">{draft.showtime.cinemaName}</span></div>
          <div className="flex justify-between py-3"><span className="text-zinc-400">Date & Time</span><span className="font-semibold">{draft.showtime.showDate} · {String(draft.showtime.startTime).slice(0, 5)}</span></div>
          <div className="flex justify-between py-3"><span className="text-zinc-400">Hall Type</span><span className="font-semibold">{draft.showtime.hallName} ({draft.showtime.hallType})</span></div>
          <div className="flex justify-between py-3"><span className="text-zinc-400">Selected Seats</span><span className="font-bold text-yellow-400">{draft.seats.map((s) => s.seatLabel).join(', ')}</span></div>
          <div className="flex justify-between py-3"><span className="text-zinc-400">Ticket Price</span><span>${ticketPrice.toFixed(2)} × {draft.seats.length}</span></div>
        </div>

        <div className="flex items-center justify-between border-t border-zinc-800 pt-4">
          <span className="text-lg font-bold">Total Price</span>
          <span className="text-3xl font-extrabold text-[#E50914]">${totalPrice.toFixed(2)}</span>
        </div>

        <p className="pt-2 text-center text-lg font-semibold">Confirm your booking?</p>

        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={handleCancel}
            disabled={submitting}
            className="rounded-xl border border-zinc-700 py-3 text-sm font-semibold text-zinc-200 hover:border-white"
          >
            Cancel Booking
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={submitting}
            className="rounded-xl bg-[#E50914] py-3 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60"
          >
            {submitting ? 'Confirming...' : 'Confirm Booking'}
          </button>
        </div>
      </div>
    </div>
  );
}
