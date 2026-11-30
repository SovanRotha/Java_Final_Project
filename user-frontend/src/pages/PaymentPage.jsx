import { useState } from 'react';
import { ArrowLeft, Banknote, CreditCard, QrCode } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { bookingsApi } from '../api/cinemaApi';
import { getErrorMessage } from '../api/client';
import QrPattern from '../components/QrPattern';
import StepProgress from '../components/StepProgress';
import { useAuth } from '../context/AuthContext';
import { useBooking } from '../context/BookingContext';
import { useToast } from '../context/ToastContext';

const METHODS = [
  { id: 'CARD', label: 'Credit / Debit Card', desc: 'Instant simulated card approval', icon: CreditCard },
  { id: 'QR', label: 'KHQR / Mobile QR', desc: 'Scan QR to pay immediately', icon: QrCode },
  { id: 'CASH', label: 'Cash at Counter', desc: 'Reserve seats now, pay at cinema counter', icon: Banknote },
];

export default function PaymentPage() {
  const { draft, estimatedTotal, setPaymentMethod, clearSeats, resetDraft } = useBooking();
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [submitting, setSubmitting] = useState(false);

  if (!draft.showtime || draft.seats.length === 0) return <Navigate to="/book/seats" replace />;
  if (!isAuthenticated) return <Navigate to="/login?redirect=/book/payment" replace />;

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      const payload = {
        showtimeId: draft.showtime.id,
        ticketQuantity: draft.seats.length,
        seatIds: draft.seats.map((s) => s.seatId),
        snacks: draft.snacks.map((s) => ({ snackItemId: s.snackItemId, quantity: s.quantity })),
        paymentMethod: draft.paymentMethod,
      };
      const booking = await bookingsApi.create(payload);
      resetDraft();
      toast.success(`Booking ${booking.bookingCode} confirmed!`);
      navigate(`/book/confirmation/${booking.id}`, { replace: true });
    } catch (err) {
      const msg = getErrorMessage(err);
      toast.error(msg);
      if (err.response?.status === 409) {
        clearSeats();
        navigate('/book/seats');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <StepProgress current={7} />

      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/book/checkout')} className="rounded-xl border border-zinc-800 bg-[#202027] p-2.5 hover:border-[#E50914]">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold">Select Payment Method</h1>
          <p className="text-sm text-zinc-400">Simulated payment for university project</p>
        </div>
      </div>

      <div className="space-y-3">
        {METHODS.map((m) => {
          const Icon = m.icon;
          const active = draft.paymentMethod === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setPaymentMethod(m.id)}
              className={`flex w-full items-center gap-4 rounded-2xl border p-5 text-left transition-all ${
                active ? 'border-[#E50914] bg-[#E50914]/15' : 'border-zinc-800 bg-[#202027] hover:border-zinc-600'
              }`}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#101014] text-[#E50914]">
                <Icon className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <p className="font-bold text-white">{m.label}</p>
                <p className="text-xs text-zinc-400">{m.desc}</p>
              </div>
              <span className={`h-5 w-5 rounded-full border-2 ${active ? 'border-[#E50914] bg-[#E50914]' : 'border-zinc-600'}`} />
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-[#202027] p-6 space-y-4">
        {draft.paymentMethod === 'CARD' && (
          <div className="space-y-3">
            <p className="text-sm font-semibold">Simulated Card Details</p>
            <input
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              className="w-full rounded-xl border border-zinc-700 bg-[#101014] px-4 py-2.5 text-sm text-white outline-none focus:border-[#E50914]"
            />
          </div>
        )}
        {draft.paymentMethod === 'QR' && (
          <div className="flex items-center gap-5">
            <QrPattern text={`PAY-${draft.showtime.id}-${estimatedTotal}`} size={110} />
            <div className="text-sm text-zinc-300 space-y-1">
              <p className="font-bold text-white">Scan Demo Cinema QR</p>
              <p className="text-xs text-zinc-400">Simulated QR verification completes immediately on confirmation.</p>
            </div>
          </div>
        )}
        {draft.paymentMethod === 'CASH' && (
          <p className="text-sm text-zinc-300">
            Your seats will be reserved immediately with payment status <span className="font-semibold text-amber-400">PENDING</span> until paid at the counter or via My Bookings.
          </p>
        )}

        <div className="flex items-center justify-between border-t border-zinc-800 pt-4">
          <span className="text-sm text-zinc-400">Estimated Total</span>
          <span className="text-2xl font-extrabold text-[#E50914]">${estimatedTotal.toFixed(2)}</span>
        </div>

        <button
          onClick={handleConfirm}
          disabled={submitting}
          className="w-full rounded-xl bg-[#E50914] py-3.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60"
        >
          {submitting ? 'Confirming Booking...' : 'Confirm & Pay'}
        </button>
      </div>
    </div>
  );
}
