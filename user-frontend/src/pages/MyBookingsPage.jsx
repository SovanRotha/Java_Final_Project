import { useEffect, useState } from 'react';
import { Calendar, MapPin, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { bookingsApi } from '../api/cinemaApi';
import { getErrorMessage } from '../api/client';
import { MoviePoster } from '../components/MovieCard';
import Spinner, { ErrorMessage } from '../components/Spinner';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    bookingsApi.myBookings()
      .then(setBookings)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">My Bookings</h1>
          <p className="text-sm text-zinc-400">View tickets, pay pending cash bookings, or cancel eligible shows</p>
        </div>
        <Link to="/movies/now-showing" className="rounded-xl bg-[#E50914] px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
          Book New Ticket
        </Link>
      </div>

      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorMessage message={error} onRetry={load} />
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-[#202027] p-14 text-center space-y-4">
          <Ticket className="mx-auto h-12 w-12 text-zinc-600" />
          <p className="text-lg font-semibold">No bookings yet</p>
          <p className="text-sm text-zinc-400">Pick a movie and reserve your seats.</p>
          <Link to="/movies/now-showing" className="inline-block rounded-xl bg-[#E50914] px-5 py-2.5 text-sm font-semibold text-white">
            Browse Movies
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div key={b.id} className="flex flex-wrap items-center gap-5 rounded-2xl border border-zinc-800 bg-[#202027] p-5">
              <div className="w-16 overflow-hidden rounded-xl border border-zinc-700 shrink-0">
                <MoviePoster movie={{ title: b.showtime?.movieTitle, posterUrl: b.showtime?.moviePosterUrl }} />
              </div>

              <div className="flex-1 min-w-[200px] space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xs font-bold text-[#E50914]">{b.bookingCode}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${b.status === 'CONFIRMED' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'}`}>
                    {b.status}
                  </span>
                  <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 text-[11px] font-medium text-zinc-300">
                    Payment: {b.payment?.status}
                  </span>
                </div>
                <h3 className="text-lg font-bold">{b.showtime?.movieTitle}</h3>
                <p className="flex flex-wrap gap-4 text-xs text-zinc-400">
                  <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {b.showtime?.cinemaName} · {b.showtime?.hallName} ({b.showtime?.hallType})</span>
                  <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {b.showtime?.showDate} {String(b.showtime?.startTime).slice(0, 5)}</span>
                </p>
                <p className="text-xs text-zinc-300">Seats: <span className="text-yellow-400 font-semibold">{b.seats?.map((s) => s.seatLabel).join(', ')}</span></p>
              </div>

              <div className="text-right space-y-2">
                <p className="text-2xl font-extrabold text-white">${Number(b.total).toFixed(2)}</p>
                <Link to={`/my-bookings/${b.id}`} className="inline-block rounded-xl border border-zinc-700 px-4 py-2 text-xs font-semibold hover:border-white">
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
