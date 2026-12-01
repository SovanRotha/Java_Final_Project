import { useEffect, useState } from 'react';
import { Film, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { moviesApi } from '../api/cinemaApi';
import { getErrorMessage } from '../api/client';
import MovieCard, { MoviePoster } from '../components/MovieCard';
import Spinner, { ErrorMessage } from '../components/Spinner';

export default function HomePage() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    setError('');
    moviesApi.list()
      .then(setMovies)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const availableMovies = movies.filter((m) => m.status === 'NOW_SHOWING');
  const firstAvailable = availableMovies[0];

  return (
    <div className="space-y-12">
      {/* Hero Banner */}
      <section className="rounded-3xl border border-zinc-800 bg-gradient-to-br from-[#1a1a22] via-[#171118] to-[#2e0910] p-8 sm:p-12">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-block rounded-full bg-[#E50914]/20 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#E50914]">
              Featured Movies
            </span>
            <h1 className="text-4xl font-extrabold sm:text-5xl">
              Book Your <span className="text-[#E50914]">Movie</span> Experience
            </h1>
            <p className="max-w-lg text-zinc-300">
              Choose a movie, pick your cinema branch and hall type (2D, 3D, VIP), select your seats, and get an instant digital receipt.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to={firstAvailable ? `/book/${firstAvailable.id}` : '/movies'}
                className="inline-flex items-center gap-2 rounded-xl bg-[#E50914] px-6 py-3 text-sm font-bold text-white hover:bg-red-700"
              >
                <Ticket className="h-4 w-4" /> Book Ticket
              </Link>
              <Link
                to="/movies"
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 px-6 py-3 text-sm font-semibold text-white hover:border-white"
              >
                <Film className="h-4 w-4" /> Browse Movies
              </Link>
            </div>
          </div>

          <div className="hidden lg:grid lg:col-span-5 grid-cols-3 gap-3 items-center">
            {movies.slice(0, 3).map((m, idx) => (
              <Link
                key={m.id}
                to={`/movies/${m.id}`}
                className={`overflow-hidden rounded-2xl border border-zinc-700 shadow-2xl ${
                  idx === 1 ? '-translate-y-3 scale-105 border-[#E50914]' : ''
                }`}
              >
                <MoviePoster movie={m} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Currently Available Movies */}
      {loading ? (
        <Spinner label="Loading movies..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={load} />
      ) : (
        <section className="space-y-5">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold">Currently Available Movies</h2>
              <p className="text-sm text-zinc-400">Select a movie to reserve seats</p>
            </div>
            <Link to="/movies" className="text-sm font-semibold text-[#E50914] hover:underline">
              See all movies →
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {availableMovies.map((m) => (
              <MovieCard key={m.id} movie={m} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
