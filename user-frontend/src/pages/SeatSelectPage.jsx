import { useEffect, useState } from 'react';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { showtimesApi } from '../api/cinemaApi';
import { getErrorMessage } from '../api/client';
import SeatGrid from '../components/SeatGrid';
import Spinner, { ErrorMessage } from '../components/Spinner';
import StepProgress from '../components/StepProgress';
import { useBooking } from '../context/BookingContext';
import { useToast } from '../context/ToastContext';

export default function SeatSelectPage() {
  const { draft, ticketPrice, ticketTotal, toggleSeat, clearSeats } = useBooking();
  const toast = useToast();
  const navigate = useNavigate();
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSeats = () => {
    if (!draft.showtime) return;
    setLoading(true);
    setError('');
    showtimesApi.seats(draft.showtime.id)
      .then((list) => {
        setSeats(list);
        // Remove any previously drafted seat that became booked
        const unavailableIds = new Set(list.filter((s) => !s.available).map((s) => s.seatId));
        if (draft.seats.some((s) => unavailableIds.has(s.seatId))) {
          clearSeats();
        }
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadSeats();
  }, [draft.showtime?.id]);

  if (!draft.showtime) return <Navigate to="/book/showtimes" replace />;

  const handleSeatClick = (seat) => {
    if (!seat.available) {
      toast.error('This seat is already booked. Please select another seat.');
      return;
    }
    toggleSeat(seat);
  };

  const handleContinue = () => {
    if (draft.seats.length === 0) {
      toast.error('Please select at least one seat.');
      return;
    }
    navigate('/book/snacks');
  };

  return (
    <div className="space-y-6">
      <StepProgress current={4} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/book/showtimes')} className="rounded-xl border border-zinc-800 bg-[#202027] p-2.5 hover:border-[#E50914]">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold">Select Seats</h1>
            <p className="text-sm text-zinc-400">
              {draft.showtime.cinemaName} · {draft.showtime.hallName} ({draft.showtime.hallType}) · {draft.showtime.showDate}{' '}
              {String(draft.showtime.startTime).slice(0, 5)}
            </p>
          </div>
        </div>
        <button onClick={loadSeats} className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 px-3.5 py-2 text-xs font-semibold hover:border-white">
          <RefreshCw className="h-3.5 w-3.5" /> Refresh Seats
        </button>
      </div>

      {loading ? (
        <Spinner label="Loading seat layout..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={loadSeats} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8">
            <SeatGrid
              seats={seats}
              selectedSeatIds={draft.seats.map((s) => s.seatId)}
              isVip={Boolean(draft.showtime.isVip)}
              onSeatClick={handleSeatClick}
            />
          </div>

          <aside className="lg:col-span-4 rounded-2xl border border-zinc-800 bg-[#202027] p-6 space-y-4 sticky top-24">
            <h2 className="text-lg font-bold">Ticket Summary</h2>
            <div className="space-y-2.5 text-sm border-b border-zinc-800 pb-4">
              <div className="flex justify-between"><span className="text-zinc-400">Movie</span><span className="font-medium text-right">{draft.movie.title}</span></div>
              <div className="flex justify-between"><span className="text-zinc-400">Hall</span><span>{draft.showtime.hallName} ({draft.showtime.hallType})</span></div>
              <div className="flex justify-between"><span className="text-zinc-400">Price / Ticket</span><span>${ticketPrice.toFixed(2)}</span></div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Selected Seats</span>
                <span className="font-semibold text-yellow-400">
                  {draft.seats.length > 0 ? draft.seats.map((s) => s.seatLabel).join(', ') : 'None'}
                </span>
              </div>
              <div className="flex justify-between"><span className="text-zinc-400">Tickets</span><span>{draft.seats.length}</span></div>
            </div>

            <div className="flex items-center justify-between text-lg font-bold">
              <span>Ticket Total</span>
              <span className="text-2xl text-[#E50914]">${ticketTotal.toFixed(2)}</span>
            </div>

            <button
              onClick={handleContinue}
              className="w-full rounded-xl bg-[#E50914] py-3 text-sm font-bold text-white hover:bg-red-700"
            >
              Continue to Snacks →
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
