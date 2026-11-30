import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Calendar, Clock } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { showtimesApi } from '../api/cinemaApi';
import { getErrorMessage } from '../api/client';
import Spinner, { ErrorMessage } from '../components/Spinner';
import StepProgress from '../components/StepProgress';
import { useBooking } from '../context/BookingContext';

export default function ShowtimeSelectPage() {
  const { draft, setShowtime } = useBooking();
  const navigate = useNavigate();
  const [showtimes, setShowtimes] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!draft.movie || !draft.cinema) return;
    showtimesApi.byMovie(draft.movie.id)
      .then((list) => {
        const now = new Date();
        const filtered = list.filter((s) => {
          if (s.cinemaId !== draft.cinema.id) return false;
          const dt = new Date(`${s.showDate}T${s.startTime}`);
          return dt > now;
        });
        setShowtimes(filtered);
        if (filtered.length > 0) setSelectedDate(filtered[0].showDate);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [draft.movie?.id, draft.cinema?.id]);

  const dates = useMemo(() => [...new Set(showtimes.map((s) => s.showDate))], [showtimes]);
  const slotsForDate = useMemo(
    () => showtimes.filter((s) => s.showDate === selectedDate),
    [showtimes, selectedDate]
  );

  if (!draft.movie || !draft.cinema) return <Navigate to="/book/cinemas" replace />;

  const handlePick = (st) => {
    setShowtime(st);
    navigate('/book/seats');
  };

  return (
    <div className="space-y-6">
      <StepProgress current={3} />

      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/book/cinemas')} className="rounded-xl border border-zinc-800 bg-[#202027] p-2.5 hover:border-[#E50914]">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold">Select Date & Showtime</h1>
          <p className="text-sm text-zinc-400">
            {draft.movie.title} · {draft.cinema.name}
          </p>
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : showtimes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-[#202027] p-12 text-center text-zinc-400">
          No upcoming showtimes at {draft.cinema.name}. Try another cinema branch.
        </div>
      ) : (
        <div className="space-y-6">
          <div className="rounded-2xl border border-zinc-800 bg-[#202027] p-6">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-zinc-400">
              <Calendar className="h-4 w-4 text-[#E50914]" /> Available Dates
            </h2>
            <div className="flex flex-wrap gap-3">
              {dates.map((d) => (
                <button
                  key={d}
                  onClick={() => setSelectedDate(d)}
                  className={`rounded-xl px-5 py-3 text-sm font-semibold transition-all ${
                    selectedDate === d
                      ? 'bg-[#E50914] text-white shadow-lg shadow-red-900/40'
                      : 'bg-[#101014] text-zinc-300 border border-zinc-800 hover:border-zinc-600'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-[#202027] p-6">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-zinc-400">
              <Clock className="h-4 w-4 text-[#E50914]" /> Showtimes & Halls
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {slotsForDate.map((st) => {
                const isSelected = draft.showtime?.id === st.id;
                return (
                  <button
                    key={st.id}
                    onClick={() => handlePick(st)}
                    className={`flex items-center justify-between rounded-2xl border p-5 text-left transition-all ${
                      isSelected
                        ? 'border-[#E50914] bg-[#E50914]/15'
                        : 'border-zinc-800 bg-[#101014] hover:border-[#E50914]'
                    }`}
                  >
                    <div>
                      <p className="text-xl font-bold text-white">{String(st.startTime).slice(0, 5)}</p>
                      <p className="mt-1 text-xs text-zinc-400">
                        {st.hallName} · <span className="text-white font-semibold">{st.hallType}</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-[#E50914]">${Number(st.ticketPrice).toFixed(2)}</p>
                      <p className="text-[11px] text-zinc-500">per seat</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
