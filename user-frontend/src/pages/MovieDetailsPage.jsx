import { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, Clock, MapPin, Tag, Ticket } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { moviesApi, showtimesApi } from '../api/cinemaApi';
import { getErrorMessage } from '../api/client';
import { MoviePoster } from '../components/MovieCard';
import Spinner, { ErrorMessage } from '../components/Spinner';
import { formatDate } from '../utils/format';

export default function MovieDetailsPage() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [showtimes, setShowtimes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([moviesApi.getById(id), showtimesApi.byMovie(id)])
      .then(([m, stList]) => {
        setMovie(m);
        const now = new Date();
        setShowtimes(stList.filter((s) => new Date(`${s.showDate}T${s.startTime}`) > now));
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner />;
  if (error) return <ErrorMessage message={error} />;

  const isNow = movie.status === 'NOW_SHOWING';
  const branchNames = [...new Set(showtimes.map((s) => s.cinemaName))];

  return (
    <div className="space-y-6">
      <Link to="/movies" className="inline-flex items-center gap-2 text-sm font-medium text-zinc-400 transition-colors hover:text-white">
        <ArrowLeft className="h-4 w-4" /> Back to Movies
      </Link>

      <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#202027]/85 p-6 sm:p-10 shadow-2xl">
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#E50914]/15 blur-3xl" />

        <div className="relative grid gap-8 md:grid-cols-12">
          <div className="md:col-span-4 overflow-hidden rounded-2xl border border-white/[0.1] shadow-xl">
            <MoviePoster movie={movie} />
          </div>

          <div className="md:col-span-8 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <span
                className={`inline-block rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
                  isNow ? 'bg-[#E50914] text-white' : 'bg-amber-400 text-zinc-950'
                }`}
              >
                {isNow ? 'Now Showing' : 'Upcoming'}
              </span>

              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{movie.title}</h1>

              <div className="flex flex-wrap gap-3 text-xs font-medium text-zinc-300">
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#101014]/70 px-3.5 py-2">
                  <Tag className="h-3.5 w-3.5 text-[#E50914]" /> {movie.genre}
                </span>
                <span className="font-mono-num inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#101014]/70 px-3.5 py-2">
                  <Clock className="h-3.5 w-3.5 text-[#E50914]" /> {movie.durationMin} min
                </span>
                {movie.releaseDate && (
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#101014]/70 px-3.5 py-2">
                    <Calendar className="h-3.5 w-3.5 text-[#E50914]" /> Released {formatDate(movie.releaseDate, true)}
                  </span>
                )}
              </div>

              <div className="space-y-1.5 pt-1">
                <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500">Synopsis</h2>
                <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                  {movie.description || 'No description provided.'}
                </p>
              </div>

              {branchNames.length > 0 && (
                <div className="space-y-2 pt-1">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
                    Playing At ({showtimes.length} upcoming screenings)
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {branchNames.map((name) => (
                      <span
                        key={name}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#101014]/60 px-3 py-1.5 text-xs text-zinc-300"
                      >
                        <MapPin className="h-3 w-3 text-[#E50914]" /> {name}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-white/[0.08] pt-6">
              {isNow ? (
                <Link
                  to={`/book/${movie.id}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#E50914] px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#E50914]/25 transition-all hover:bg-red-600 hover:-translate-y-0.5"
                >
                  <Ticket className="h-4 w-4" /> Select Showtime & Seats
                </Link>
              ) : (
                <span className="inline-block rounded-xl border border-white/[0.1] bg-[#101014]/60 px-5 py-2.5 text-sm text-zinc-400">
                  Coming soon — advance tickets not open yet
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
