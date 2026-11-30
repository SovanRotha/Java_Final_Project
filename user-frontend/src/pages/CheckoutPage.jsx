import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import StepProgress from '../components/StepProgress';
import { useAuth } from '../context/AuthContext';
import { useBooking } from '../context/BookingContext';

export default function CheckoutPage() {
  const { draft, ticketPrice, ticketTotal, snackTotal, estimatedTotal } = useBooking();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  if (!draft.showtime || draft.seats.length === 0) return <Navigate to="/book/seats" replace />;
  if (!isAuthenticated) return <Navigate to="/login?redirect=/book/checkout" replace />;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <StepProgress current={6} />

      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/book/snacks')} className="rounded-xl border border-zinc-800 bg-[#202027] p-2.5 hover:border-[#E50914]">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold">Checkout Summary</h1>
          <p className="text-sm text-zinc-400">Review your booking details before payment</p>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-[#202027] p-6 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2 text-sm border-b border-zinc-800 pb-5">
          <div><p className="text-xs text-zinc-400">Customer</p><p className="font-semibold">{user?.name} ({user?.email})</p></div>
          <div><p className="text-xs text-zinc-400">Movie</p><p className="font-semibold">{draft.movie.title}</p></div>
          <div><p className="text-xs text-zinc-400">Cinema & Hall</p><p className="font-semibold">{draft.showtime.cinemaName} · {draft.showtime.hallName} ({draft.showtime.hallType})</p></div>
          <div><p className="text-xs text-zinc-400">Date & Time</p><p className="font-semibold">{draft.showtime.showDate} at {String(draft.showtime.startTime).slice(0, 5)}</p></div>
          <div><p className="text-xs text-zinc-400">Seats ({draft.seats.length})</p><p className="font-semibold text-yellow-400">{draft.seats.map((s) => s.seatLabel).join(', ')}</p></div>
          <div><p className="text-xs text-zinc-400">Ticket Price</p><p className="font-semibold">${ticketPrice.toFixed(2)} × {draft.seats.length} = ${ticketTotal.toFixed(2)}</p></div>
        </div>

        {draft.snacks.length > 0 && (
          <div className="space-y-2 border-b border-zinc-800 pb-5 text-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Snacks & Drinks</p>
            {draft.snacks.map((s) => (
              <div key={s.snackItemId} className="flex justify-between">
                <span>{s.name} ({s.size}) × {s.quantity}</span>
                <span className="font-medium">${(s.price * s.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-zinc-400">Estimated Total</p>
            <p className="text-xs text-zinc-500 flex items-center gap-1 mt-0.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Final price is verified & calculated by the backend
            </p>
          </div>
          <span className="text-3xl font-extrabold text-[#E50914]">${estimatedTotal.toFixed(2)}</span>
        </div>

        <button
          onClick={() => navigate('/book/payment')}
          className="w-full rounded-xl bg-[#E50914] py-3.5 text-sm font-bold text-white hover:bg-red-700"
        >
          Proceed to Payment →
        </button>
      </div>
    </div>
  );
}
