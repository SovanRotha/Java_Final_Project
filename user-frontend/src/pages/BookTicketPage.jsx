import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { moviesApi, showtimesApi } from '../api/cinemaApi';
import { getErrorMessage } from '../api/client';
import SeatGrid from '../components/SeatGrid';
import Spinner, { ErrorMessage } from '../components/Spinner';
import { useBooking } from '../context/BookingContext';
import { useToast } from '../context/ToastContext';

/**
 * Simple step-by-step booking screen:
 * 1. Cinema branch -> 2. Date -> 3. Showtime & Hall Type -> 4. Seats -> Summary
 */
export default function BookTicketPage() {
  const { movieId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { setSelection } = useBooking();

  const [movie, setMovie] = useState(null);
  const [showtimes, setShowtimes] = useState([]);
  const [selectedCinemaId, setSelectedCinemaId] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedShowtime, setSelectedShowtime] = useState(null);
  const [seats, setSeats] = useState([]);
  const [pickedSeats, setPickedSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([moviesApi.getById(movieId), showtimesApi.byMovie(movieId)])
      .then(([m, stList]) => {
        setMovie(m);
        // Filter out past showtimes
        const now = new Date();
        const upcoming = stList.filter((s) => new Date(`${s.showDate}T${s.startTime}`) > now);
        setShowtimes(upcoming);
        if (upcoming.length > 0) {
          setSelectedCinemaId(upcoming[0].cinemaId);
          setSelectedDate(upcoming[0].showDate);
        }
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [movieId]);

  // Unique cinemas from available showtimes
  const cinemas = [];
  for (const s of showtimes) {
    if (!cinemas.some((c) => c.id === s.cinemaId)) {
      cinemas.push({ id: s.cinemaId, name: s.cinemaName });
    }
  }

  // Unique dates for selected cinema
  const dates = [];
  for (const s of showtimes) {
    if (s.cinemaId === selectedCinemaId && !dates.includes(s.showDate)) {
      dates.push(s.showDate);
    }
  }

  // Showtimes matching cinema + date
  const matchingShowtimes = showtimes.filter(
    (s) => s.cinemaId === selectedCinemaId && s.showDate === selectedDate
  );

  // Load seats whenever a showtime is chosen
  useEffect(() => {
    if (!selectedShowtime) {
      setSeats([]);
      setPickedSeats([]);
      return;
    }
    showtimesApi.seats(selectedShowtime.id)
      .then((list) => {
        setSeats(list);
        setPickedSeats([]);
      })
      .catch((err) => toast.error(getErrorMessage(err)));
  }, [selectedShowtime?.id]);

  const handleSeatClick = (seat) => {
    if (!seat.available) {
      toast.error('This seat is already booked. Please select another seat.');
      return;
    }
    const exists = pickedSeats.some((s) => s.seatId === seat.seatId);
    if (exists) {
      setPickedSeats(pickedSeats.filter((s) => s.seatId !== seat.seatId));
    } else {
      setPickedSeats([...pickedSeats, seat]);
    }
  };

  const handleContinue = () => {
    if (!selectedShowtime) return toast.error('Please select a showtime and hall.');
    if (pickedSeats.length === 0) return toast.error('Please select at least one seat.');
    setSelection(movie, selectedShowtime, pickedSeats);
    navigate('/book/summary');
  };

  if (loading) return <Spinner label="Loading booking options..." />;
  if (error) return <ErrorMessage message={error} />;

  const ticketPrice = Number(selectedShowtime?.ticketPrice || 0);
  const totalPrice = ticketPrice * pickedSeats.length;

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Link to={`/movies/${movie.id}`} className="rounded-xl border border-zinc-800 bg-[#202027] p-2.5 hover:border-[#E50914]">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold">Book Ticket: {movie.title}</h1>
          <p className="text-sm text-zinc-400">{movie.genre} · {movie.durationMin} min</p>
        </div>
      </div>

      {showtimes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-[#202027] p-12 text-center text-zinc-400">
          No upcoming showtimes scheduled for this movie yet.
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8 space-y-6">
            {/* 1. Cinema Branch */}
            <div className="rounded-2xl border border-zinc-800 bg-[#202027] p-6 space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-400">1. Select Cinema Branch</h2>
              <div className="flex flex-wrap gap-3">
                {cinemas.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      setSelectedCinemaId(c.id);
                      const firstForCinema = showtimes.find((s) => s.cinemaId === c.id);
                      setSelectedDate(firstForCinema ? firstForCinema.showDate : '');
                      setSelectedShowtime(null);
                    }}
                    className={`rounded-xl px-4 py-2.5 text-sm font-semibold border transition-colors ${
                      selectedCinemaId === c.id
                        ? 'bg-[#E50914] border-[#E50914] text-white'
                        : 'bg-[#101014] border-zinc-800 text-zinc-300 hover:border-zinc-600'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Date */}
            <div className="rounded-2xl border border-zinc-800 bg-[#202027] p-6 space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-400">2. Select Date</h2>
              <div className="flex flex-wrap gap-3">
                {dates.map((d) => (
                  <button
                    key={d}
                    onClick={() => { setSelectedDate(d); setSelectedShowtime(null); }}
                    className={`rounded-xl px-4 py-2.5 text-sm font-semibold border transition-colors ${
                      selectedDate === d
                        ? 'bg-[#E50914] border-[#E50914] text-white'
                        : 'bg-[#101014] border-zinc-800 text-zinc-300 hover:border-zinc-600'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Showtime & Hall Type */}
            <div className="rounded-2xl border border-zinc-800 bg-[#202027] p-6 space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-400">3. Select Showtime & Hall Type</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {matchingShowtimes.map((st) => {
                  const active = selectedShowtime?.id === st.id;
                  return (
                    <button
                      key={st.id}
                      onClick={() => setSelectedShowtime(st)}
                      className={`flex items-center justify-between rounded-xl border p-4 text-left transition-colors ${
                        active
                          ? 'border-[#E50914] bg-[#E50914]/15'
                          : 'border-zinc-800 bg-[#101014] hover:border-zinc-600'
                      }`}
                    >
                      <div>
                        <p className="text-lg font-bold text-white">{String(st.startTime).slice(0, 5)}</p>
                        <p className="text-xs text-zinc-400">{st.hallName} · <strong className="text-white">{st.hallType}</strong></p>
                      </div>
                      <span className="text-base font-bold text-[#E50914]">${Number(st.ticketPrice).toFixed(2)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Interactive Seat Layout */}
            {selectedShowtime && (
              <div className="space-y-3">
                <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-400">
                  4. Select Seats ({selectedShowtime.hallName} – {selectedShowtime.hallType})
                </h2>
                <SeatGrid
                  seats={seats}
                  selectedSeatIds={pickedSeats.map((s) => s.seatId)}
                  isVip={selectedShowtime.hallType === 'VIP'}
                  onSeatClick={handleSeatClick}
                />
              </div>
            )}
          </div>

          {/* Live Price Summary Panel */}
          <aside className="lg:col-span-4 rounded-2xl border border-zinc-800 bg-[#202027] p-6 space-y-4 sticky top-24">
            <h2 className="text-lg font-bold">Ticket Summary</h2>
            <div className="space-y-2.5 text-sm border-b border-zinc-800 pb-4">
              <div className="flex justify-between"><span className="text-zinc-400">Movie</span><span className="font-semibold text-right">{movie.title}</span></div>
              <div className="flex justify-between"><span className="text-zinc-400">Cinema</span><span>{selectedShowtime?.cinemaName || '—'}</span></div>
              <div className="flex justify-between"><span className="text-zinc-400">Date & Time</span><span>{selectedShowtime ? `${selectedShowtime.showDate} ${String(selectedShowtime.startTime).slice(0, 5)}` : '—'}</span></div>
              <div className="flex justify-between"><span className="text-zinc-400">Hall Type</span><span>{selectedShowtime ? `${selectedShowtime.hallName} (${selectedShowtime.hallType})` : '—'}</span></div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Selected Seats</span>
                <span className="font-semibold text-yellow-400">
                  {pickedSeats.length > 0 ? pickedSeats.map((s) => s.seatLabel).join(', ') : 'None'}
                </span>
              </div>
              <div className="flex justify-between"><span className="text-zinc-400">Ticket Price</span><span>${ticketPrice.toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-zinc-400">Quantity</span><span>{pickedSeats.length}</span></div>
            </div>

            <div className="flex items-center justify-between text-lg font-bold">
              <span>Total Price</span>
              <span className="text-2xl text-[#E50914]">${totalPrice.toFixed(2)}</span>
            </div>

            <button
              onClick={handleContinue}
              className="w-full rounded-xl bg-[#E50914] py-3 text-sm font-bold text-white hover:bg-red-700"
            >
              Review Booking →
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
