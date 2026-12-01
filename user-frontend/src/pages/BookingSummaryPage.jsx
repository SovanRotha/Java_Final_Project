import { useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { bookingsApi } from '../api/cinemaApi';
import { getErrorMessage } from '../api/client';
import ConfirmDialog from '../components/ConfirmDialog';
import { useAuth } from '../context/AuthContext';
import { useBooking } from '../context/BookingContext';
import { useToast } from '../context/ToastContext';
import { formatDate, formatTime } from '../utils/format';

export default function BookingSummaryPage() {
  const { draft, ticketPrice, totalPrice, resetDraft } = useBooking();
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [cancelModal, setCancelModal] = useState(false);
  const exitingRef = useRef(false);

  if (!draft.movie || !draft.showtime || draft.seats.length === 0) {
    return exitingRef.current ? null : <Navigate to="/movies" replace />;
  }
  if (!isAuthenticated) {
    return <Navigate to="/login?redirect=/book/summary" replace />;
  }

  const handleConfirm = async () => {
    const showDt = new Date(`${draft.showtime.showDate}T${draft.showtime.startTime}`);
    if (showDt <= new Date()) {
      toast.error('This showtime has already started. Please pick another time.');
      return navigate(`/book/${draft.movie.id}`);
    }

    setSubmitting(true);
    try {
      const created = await bookingsApi.create({
        showtimeId: draft.showtime.id,
        seatIds: draft.seats.map((s) => s.seatId),
      });
      exitingRef.current = true;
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

  const handleDiscard = () => {
    exitingRef.current = true;
    resetDraft();
    setCancelModal(false);
    toast.info('Booking cancelled.');
    navigate('/');
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigate(`/book/${draft.movie.id}`)}
            className="rounded-xl border border-white/[0.08] bg-[#202027] p-2.5 transition-colors hover:border-[#E50914]"
            title="Edit seats"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#E50914]">Final Step</p>
            <h1 className="text-2xl font-extrabold tracking-tight">Booking Summary</h1>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate(`/book/${draft.movie.id}`)}
          className="text-xs font-semibold text-zinc-300 underline hover:text-white"
        >
          Edit Seats
        </button>
      </div>

      <div className="rounded-3xl border border-white/[0.08] bg-[#202027] p-6 sm:p-8 space-y-5 shadow-2xl">
        <div className="space-y-3 text-sm divide-y divide-white/[0.07]">
          <div className="flex justify-between pb-3">
            <span className="text-zinc-400">Movie</span>
            <span className="font-bold text-white">{draft.movie.title}</span>
          </div>
          <div className="flex justify-between py-3">
            <span className="text-zinc-400">Cinema Branch</span>
            <span className="font-semibold">{draft.showtime.cinemaName}</span>
          </div>
          <div className="flex justify-between py-3">
            <span className="text-zinc-400">Date & Showtime</span>
            <span className="font-semibold">
              {formatDate(draft.showtime.showDate, true)} · {formatTime(draft.showtime.startTime)}
            </span>
          </div>
          <div className="flex justify-between py-3">
            <span className="text-zinc-400">Hall Experience</span>
            <span className="font-semibold">
              {draft.showtime.hallName} ({draft.showtime.hallType})
            </span>
          </div>
          <div className="flex justify-between py-3">
            <span className="text-zinc-400">Selected Seats ({draft.seats.length})</span>
            <span className="font-mono-num font-bold text-yellow-400">
              {draft.seats.map((s) => s.seatLabel).join(', ')}
            </span>
          </div>
          <div className="flex justify-between py-3">
            <span className="text-zinc-400">Ticket Calculation</span>
            <span className="font-mono-num">${ticketPrice.toFixed(2)} × {draft.seats.length}</span>
          </div>
        </div>

        <div className="flex items-baseline justify-between rounded-2xl border border-white/[0.07] bg-[#101014]/70 px-5 py-4">
          <span className="text-sm font-semibold text-zinc-300">Total Price</span>
          <span className="font-mono-num text-3xl font-extrabold text-[#E50914]">
            ${totalPrice.toFixed(2)}
          </span>
        </div>

        <p className="text-center text-base font-semibold text-zinc-200">Confirm your booking?</p>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={() => setCancelModal(true)}
            disabled={submitting}
            className="rounded-xl border border-white/[0.12] py-3 text-sm font-semibold text-zinc-300 transition-colors hover:border-white/30 hover:text-white"
          >
            Cancel Booking
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={submitting}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#E50914] py-3 text-sm font-bold text-white shadow-lg shadow-[#E50914]/25 transition-all hover:bg-red-600 disabled:opacity-60"
          >
            <CheckCircle2 className="h-4 w-4" />
            {submitting ? 'Confirming...' : 'Confirm Booking'}
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={cancelModal}
        title="Discard Booking?"
        message="Your selected seats will be cleared and you will return to the home page."
        confirmLabel="Yes, Discard"
        onConfirm={handleDiscard}
        onCancel={() => setCancelModal(false)}
      />
    </div>
  );
}
