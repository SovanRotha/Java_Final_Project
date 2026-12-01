import { useEffect, useState } from 'react';
import { Armchair, ArrowRight, Clock, Film, QrCode, Sparkles, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { moviesApi } from '../api/cinemaApi';
import { getErrorMessage } from '../api/client';
import MovieCard, { MoviePoster } from '../components/MovieCard';
import Spinner, { ErrorMessage } from '../components/Spinner';

const HOW_IT_WORKS = [
  { step: '01', title: 'Pick a Movie', desc: 'Browse Now Showing titles and check genres & runtimes.', icon: Film },
  { step: '02', title: 'Choose Hall & Seats', desc: 'Select 2D ($5), 3D ($7), or VIP ($12) and tap green seats.', icon: Armchair },
  { step: '03', title: 'Get Digital Ticket', desc: 'Confirm instantly and view or print your receipt anytime.', icon: QrCode },
];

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
  const upcomingMovies = movies.filter((m) => m.status === 'UPCOMING');
  const featured = availableMovies[0] || movies[0];

  return (
    <div className="space-y-14">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#202027]/80 p-7 sm:p-11 lg:p-14 shadow-2xl">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#E50914]/18 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-12 h-64 w-64 rounded-full bg-rose-500/8 blur-3xl" />

        <div className="relative grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E50914]/35 bg-[#E50914]/12 px-3.5 py-1 text-xs font-semibold text-[#ff5a63]">
                <Sparkles className="h-3.5 w-3.5" /> Featured Premiere
              </span>
              <span className="font-mono-num rounded-full border border-white/[0.08] bg-[#101014]/70 px-3 py-1 text-[11px] text-zinc-400">
                2D $5 · 3D $7 · VIP $12
              </span>
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight leading-[1.08] sm:text-5xl">
              Book Your <span className="text-[#E50914]">Movie</span> Experience
            </h1>

            <p className="max-w-xl text-sm sm:text-base leading-relaxed text-zinc-300">
              Select your favorite branch, preview real-time hall seating, reserve multiple seats at once, and get your printable cinema pass in seconds.
            </p>

            {featured && (
              <div className="inline-flex flex-wrap items-center gap-3 rounded-2xl border border-white/[0.08] bg-[#101014]/75 px-4 py-2.5 text-xs text-zinc-300">
                <span className="text-zinc-500 uppercase tracking-wider font-bold text-[10px]">Spotlight</span>
                <span className="font-bold text-white">{featured.title}</span>
                <span className="text-zinc-600">•</span>
                <span>{featured.genre}</span>
                <span className="text-zinc-600">•</span>
                <span className="font-mono-num flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-[#E50914]" /> {featured.durationMin}m
                </span>
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to={featured && featured.status === 'NOW_SHOWING' ? `/book/${featured.id}` : '/movies'}
                className="inline-flex items-center gap-2 rounded-xl bg-[#E50914] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#E50914]/30 transition-all hover:bg-red-600 hover:-translate-y-0.5"
              >
                <Ticket className="h-4 w-4" /> Book Ticket Now
              </Link>
              <Link
                to="/movies"
                className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.03] px-6 py-3.5 text-sm font-semibold text-zinc-200 transition-colors hover:border-white/30 hover:text-white"
              >
                <Film className="h-4 w-4" /> Browse All Movies
              </Link>
            </div>
          </div>

          <div className="hidden lg:grid lg:col-span-5 grid-cols-3 gap-3 items-center">
            {movies.slice(0, 3).map((m, idx) => (
              <Link
                key={m.id}
                to={`/movies/${m.id}`}
                className={`overflow-hidden rounded-2xl border transition-all duration-300 hover:scale-105 ${
                  idx === 1
                    ? '-translate-y-3 scale-105 border-[#E50914]/70 shadow-2xl shadow-[#E50914]/15'
                    : 'border-white/[0.1] opacity-90 hover:opacity-100'
                }`}
              >
                <MoviePoster movie={m} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Quick 3-Step Guide */}
      <section className="grid gap-4 sm:grid-cols-3">
        {HOW_IT_WORKS.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.step}
              className="flex items-start gap-4 rounded-2xl border border-white/[0.07] bg-[#202027]/60 p-5"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E50914]/15 text-[#E50914]">
                <Icon className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono-num text-[11px] font-bold text-[#E50914]">{item.step}</span>
                  <h2 className="text-sm font-bold text-white">{item.title}</h2>
                </div>
                <p className="text-xs leading-relaxed text-zinc-400">{item.desc}</p>
              </div>
            </div>
          );
        })}
      </section>

      {loading ? (
        <Spinner label="Loading screenings..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={load} />
      ) : (
        <>
          <section className="space-y-6">
            <div className="flex items-end justify-between border-b border-white/[0.07] pb-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">Currently Available Movies</h2>
                <p className="mt-0.5 text-sm text-zinc-400">
                  {availableMovies.length} movie{availableMovies.length === 1 ? '' : 's'} open for seat reservation
                </p>
              </div>
              <Link to="/movies" className="inline-flex items-center gap-1 text-sm font-semibold text-[#E50914] hover:underline">
                Full catalog <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {availableMovies.map((m) => (
                <MovieCard key={m.id} movie={m} />
              ))}
            </div>
          </section>

          {upcomingMovies.length > 0 && (
            <section className="space-y-6">
              <div className="border-b border-white/[0.07] pb-4">
                <h2 className="text-xl font-bold tracking-tight">Coming Soon</h2>
                <p className="mt-0.5 text-sm text-zinc-400">Upcoming releases heading to CineBook</p>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {upcomingMovies.map((m) => (
                  <MovieCard key={m.id} movie={m} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
