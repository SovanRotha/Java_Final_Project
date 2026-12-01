import { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, Check, MapPin, RotateCcw } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { moviesApi, showtimesApi } from '../api/cinemaApi';
import { getErrorMessage } from '../api/client';
import SeatGrid from '../components/SeatGrid';
import Spinner, { ErrorMessage } from '../components/Spinner';
import { useBooking } from '../context/BookingContext';
import { useToast } from '../context/ToastContext';
import { formatDate, formatTime } from '../utils/format';

const MAX_SEATS = 8;

function StepBadge({ num, done }) {
  return (
    <span
      className={`font-mono-num flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${done
        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
        : 'bg-[#E50914]/20 text-[#E50914] border border-[#E50914]/40'
        }`}
    >
      {done ? <Check className="h-3.5 w-3.5" /> : num}
    </span>
  );
}

export default function BookTicketPage() {
  const { movieId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { draft, setSelection } = useBooking();

  const [movie, setMovie] = useState(null);
  const [showtimes, setShowtimes] = useState([]);
  const [selectedCinemaId, setSelectedCinemaId] = useState(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedShowtime, setSelectedShowtime] = useState(null);
  const [seats, setSeats] = useState([]);
  const [pickedSeats, setPickedSeats] = useState([]);
  const [seatsLoading, setSeatsLoading] = useState(false);
  const [stepError, setStepError] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([moviesApi.getById(movieId), showtimesApi.byMovie(movieId)])
      .then(([m, stList]) => {
        setMovie(m);
        const now = new Date();
        const upcoming = stList.filter((s) => new Date(`${s.showDate}T${s.startTime}`) > now);
        setShowtimes(upcoming);

        // Restore previous draft selection if customer clicked Back from Summary
        const savedShowtime =
          draft.movie?.id === m.id && draft.showtime
            ? upcoming.find((s) => s.id === draft.showtime.id)
            : null;

        if (savedShowtime) {
          setSelectedCinemaId(savedShowtime.cinemaId);
          setSelectedDate(savedShowtime.showDate);
          setSelectedShowtime(savedShowtime);
        } else if (upcoming.length > 0) {
          setSelectedCinemaId(upcoming[0].cinemaId);
          setSelectedDate(upcoming[0].showDate);
        }
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [movieId]);

  const cinemas = [];
  for (const s of showtimes) {
    if (!cinemas.some((c) => c.id === s.cinemaId)) {
      cinemas.push({ id: s.cinemaId, name: s.cinemaName });
    }
  }

  const dates = [];
  for (const s of showtimes) {
    if (s.cinemaId === selectedCinemaId && !dates.includes(s.showDate)) {
      dates.push(s.showDate);
    }
  }

  const matchingShowtimes = showtimes.filter(
    (s) => s.cinemaId === selectedCinemaId && s.showDate === selectedDate
  );

  useEffect(() => {
    if (!selectedShowtime) {
      setSeats([]);
      setPickedSeats([]);
      return;
    }
    setSeatsLoading(true);
    showtimesApi.seats(selectedShowtime.id)
      .then((list) => {
        setSeats(list);
        // Preserve draft seats if still available on this showtime
        if (draft.showtime?.id === selectedShowtime.id && draft.seats.length > 0) {
          const restored = list.filter(
            (s) => s.available && draft.seats.some((ds) => ds.seatId === s.seatId)
          );
          setPickedSeats(restored);
        } else {
          setPickedSeats([]);
        }
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setSeatsLoading(false));
  }, [selectedShowtime?.id]);

  const handleSeatClick = (seat) => {
    setStepError('');
    if (!seat.available) {
      toast.error('This seat is already booked. Please select another seat.');
      return;
    }
    setPickedSeats((prev) => {
      if (prev.some((s) => s.seatId === seat.seatId)) {
        return prev.filter((s) => s.seatId !== seat.seatId);
      }
      if (prev.length >= MAX_SEATS) {
        const msg = `You can select up to ${MAX_SEATS} seats per booking.`;
        setStepError(msg);
        toast.error(msg);
        return prev;
      }
      return [...prev, seat];
    });
  };

  const handleContinue = () => {
    if (!selectedCinemaId) {
      const msg = 'Please select a cinema branch.';
      setStepError(msg);
      return toast.error(msg);
    }
    if (!selectedDate) {
      const msg = 'Please select a screening date.';
      setStepError(msg);
      return toast.error(msg);
    }
    if (!selectedShowtime) {
      const msg = 'Please select a showtime and hall in Step 3.';
      setStepError(msg);
      return toast.error(msg);
    }
    if (pickedSeats.length === 0) {
      const msg = 'Please select at least one green seat on the seat map.';
      setStepError(msg);
      return toast.error(msg);
    }
    setStepError('');
    setSelection(movie, selectedShowtime, pickedSeats);
    navigate('/book/summary');
  };

  if (loading) return <Spinner label="Loading showtimes..." />;
  if (error) return <ErrorMessage message={error} />;

  const ticketPrice = Number(selectedShowtime?.ticketPrice || 0);
  const totalPrice = ticketPrice * pickedSeats.length;
  const availableCount = seats.filter((s) => s.available).length;

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Link
          to={`/movies/${movie.id}`}
          className="rounded-xl border border-white/[0.08] bg-[#202027] p-2.5 transition-colors hover:border-[#E50914]"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#E50914]">Step-by-Step Booking</p>
          <h1 className="text-2xl font-extrabold tracking-tight">{movie.title}</h1>
        </div>
      </div>

      {showtimes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#202027] p-12 text-center text-zinc-400">
          No upcoming showtimes scheduled for this movie yet.
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8 space-y-5">
            {/* Step 1: Cinema */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#202027] p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <StepBadge num="01" done={Boolean(selectedCinemaId)} />
                <h2 className="text-sm font-bold tracking-wide text-zinc-200">Select Cinema Branch</h2>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {cinemas.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setStepError('');
                      setSelectedCinemaId(c.id);
                      const firstForCinema = showtimes.find((s) => s.cinemaId === c.id);
                      setSelectedDate(firstForCinema ? firstForCinema.showDate : '');
                      setSelectedShowtime(null);
                    }}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold border transition-all ${selectedCinemaId === c.id
                      ? 'bg-[#E50914] border-[#E50914] text-white shadow-md shadow-[#E50914]/20'
                      : 'bg-[#101014] border-white/[0.08] text-zinc-300 hover:border-white/25'
                      }`}
                  >
                    <MapPin className="h-3.5 w-3.5 opacity-80" /> {c.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Date */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#202027] p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <StepBadge num="02" done={Boolean(selectedDate)} />
                <h2 className="text-sm font-bold tracking-wide text-zinc-200">Select Screening Date</h2>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {dates.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      setStepError('');
                      setSelectedDate(d);
                      setSelectedShowtime(null);
                    }}
                    className={`rounded-xl px-4 py-2.5 text-sm font-semibold border transition-all ${selectedDate === d
                      ? 'bg-[#E50914] border-[#E50914] text-white shadow-md shadow-[#E50914]/20'
                      : 'bg-[#101014] border-white/[0.08] text-zinc-300 hover:border-white/25'
                      }`}
                  >
                    {formatDate(d)}
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3: Showtime & Hall */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#202027] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <StepBadge num="03" done={Boolean(selectedShowtime)} />
                  <h2 className="text-sm font-bold tracking-wide text-zinc-200">Select Showtime & Hall Type</h2>
                </div>
                {!selectedShowtime && (
                  <span className="text-xs text-amber-300 font-medium">Pick a slot to view seats</span>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {matchingShowtimes.map((st) => {
                  const active = selectedShowtime?.id === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        setStepError('');
                        setSelectedShowtime(st);
                      }}
                      className={`flex items-center justify-between rounded-xl border p-4 text-left transition-all ${active
                        ? 'border-[#E50914] bg-[#E50914]/14 shadow-md shadow-[#E50914]/10'
                        : 'border-white/[0.08] bg-[#101014] hover:border-white/25'
                        }`}
                    >
                      <div>
                        <p className="font-mono-num text-base font-bold text-white">
                          {formatTime(st.startTime)}
                        </p>
                        <p className="mt-0.5 text-xs text-zinc-400">
                          {st.hallName} ·{' '}
                          <span className={`font-bold ${st.hallType === 'VIP' ? 'text-amber-300' : 'text-zinc-200'}`}>
                            {st.hallType}
                          </span>
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="font-mono-num text-base font-bold text-[#E50914]">
                          ${Number(st.ticketPrice).toFixed(2)}
                        </span>
                        <p className="text-[10px] text-zinc-500">per ticket</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 4: Seats */}
            {selectedShowtime ? (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <div className="flex items-center gap-2.5">
                    <StepBadge num="04" done={pickedSeats.length > 0} />
                    <h2 className="text-sm font-bold tracking-wide text-zinc-200">
                      Choose Seats — {selectedShowtime.hallName} ({selectedShowtime.hallType})
                    </h2>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-zinc-400">
                    <span>
                      <strong className="font-mono-num text-emerald-400">{availableCount}</strong> of{' '}
                      <span className="font-mono-num">{seats.length}</span> free (max {MAX_SEATS})
                    </span>
                    {pickedSeats.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setPickedSeats([])}
                        className="inline-flex items-center gap-1 text-zinc-300 hover:text-white underline"
                      >
                        <RotateCcw className="h-3 w-3" /> Clear
                      </button>
                    )}
                  </div>
                </div>

                {seatsLoading ? (
                  <Spinner label="Loading hall seats..." />
                ) : (
                  <SeatGrid
                    seats={seats}
                    selectedSeatIds={pickedSeats.map((s) => s.seatId)}
                    isVip={selectedShowtime.hallType === 'VIP'}
                    onSeatClick={handleSeatClick}
                  />
                )}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-white/[0.1] bg-[#202027]/40 p-8 text-center text-sm text-zinc-400">
                Select a showtime in <strong className="text-zinc-200">Step 03</strong> above to open the interactive seat layout.
              </div>
            )}
          </div>

          {/* Sticky Summary Card */}
          <aside className="lg:col-span-4 rounded-2xl border border-white/[0.08] bg-[#202027]/95 p-6 space-y-5 sticky top-24 shadow-2xl">
            <div className="border-b border-white/[0.08] pb-4">
              <p className="text-[11px] font-bold uppercase tracking-widest text-zinc-500">Ticket Summary</p>
              <h2 className="mt-1 text-lg font-bold text-white">{movie.title}</h2>
            </div>

            <div className="space-y-3 text-sm border-b border-white/[0.08] pb-4">
              <div className="flex justify-between gap-2">
                <span className="text-zinc-400">Cinema</span>
                <span className="font-medium text-right">{selectedShowtime?.cinemaName || '—'}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-zinc-400">Date & Time</span>
                <span className="text-right font-medium">
                  {selectedShowtime ? `${formatDate(selectedShowtime.showDate)} · ${formatTime(selectedShowtime.startTime)}` : '—'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-zinc-400">Hall</span>
                <span>{selectedShowtime ? `${selectedShowtime.hallName} (${selectedShowtime.hallType})` : '—'}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-zinc-400">Price</span>
                <span className="font-mono-num">${ticketPrice.toFixed(2)} × {pickedSeats.length}</span>
              </div>
              <div className="pt-1">
                <span className="text-xs text-zinc-400 block mb-2">Selected Seats</span>
                {pickedSeats.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {pickedSeats.map((s) => (
                      <span key={s.seatId} className="font-mono-num rounded-md bg-yellow-400 px-2 py-0.5 text-xs font-bold text-zinc-950">
                        {s.seatLabel}
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-xs text-zinc-500 italic">No seats selected yet</span>
                )}
              </div>
            </div>

            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-zinc-300">Total Price</span>
              <span className="font-mono-num text-3xl font-extrabold text-white">
                ${totalPrice.toFixed(2)}
              </span>
            </div>

            {stepError && (
              <div className="flex items-start gap-2 rounded-xl border border-red-800/80 bg-red-950/60 px-3.5 py-2.5 text-xs text-red-200">
                <AlertCircle className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                <span>{stepError}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleContinue}
              className="w-full rounded-xl bg-[#E50914] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#E50914]/25 transition-all hover:bg-red-600"
            >
              Review Summary →
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
