import { useEffect, useState } from 'react';
import { ArrowRight, Film, Search, Sparkles, Ticket } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { moviesApi } from '../api/cinemaApi';
import { getErrorMessage } from '../api/client';
import MovieCard, { MoviePoster } from '../components/MovieCard';
import Spinner, { ErrorMessage } from '../components/Spinner';
import { useBooking } from '../context/BookingContext';

export default function HomePage() {
  const [nowShowing, setNowShowing] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { setMovie } = useBooking();
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    setError('');
    Promise.all([moviesApi.nowShowing(), moviesApi.upcoming()])
      .then(([now, up]) => {
        setNowShowing(now);
        setUpcoming(up);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleBook = (movie) => {
    setMovie(movie);
    navigate('/book/cinemas');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/movies?search=${encodeURIComponent(search.trim())}`);
  };

  return (
    <div className="space-y-14">
      <section className="relative overflow-hidden rounded-3xl border border-zinc-800 bg-gradient-to-br from-[#1a1a22] via-[#171118] to-[#2e0910] p-8 sm:p-12 lg:p-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#E50914]/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#E50914]">
              <Sparkles className="h-3.5 w-3.5" /> Now Showing in Cinemas
            </span>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Book Your <span className="text-[#E50914]">Movie</span> Experience
            </h1>
            <p className="max-w-xl text-base text-zinc-300">
              Browse blockbusters, pick your favorite branch and hall (2D, 3D, IMAX, VIP), reserve your seats, and add snacks in one seamless checkout.
            </p>

            <form onSubmit={handleSearch} className="flex flex-wrap gap-3 max-w-lg">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3.5 top-3 h-4 w-4 text-zinc-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search movies..."
                  className="w-full rounded-xl border border-zinc-700 bg-[#101014]/90 py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-[#E50914]"
                />
              </div>
              <button type="submit" className="rounded-xl bg-[#E50914] px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
                Search
              </button>
            </form>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link to="/movies/now-showing" className="inline-flex items-center gap-2 rounded-xl bg-[#E50914] px-6 py-3 text-sm font-bold text-white hover:bg-red-700">
                <Ticket className="h-4 w-4" /> Book Tickets
              </Link>
              <Link to="/movies" className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 px-6 py-3 text-sm font-semibold text-white hover:border-white">
                <Film className="h-4 w-4" /> Browse All Movies
              </Link>
            </div>
          </div>

          <div className="hidden lg:grid lg:col-span-5 grid-cols-3 gap-3 items-center">
            {nowShowing.slice(0, 3).map((m, idx) => (
              <Link
                key={m.id}
                to={`/movies/${m.id}`}
                className={`overflow-hidden rounded-2xl border border-zinc-700 shadow-2xl transition-transform hover:scale-105 ${
                  idx === 1 ? '-translate-y-4 scale-105 border-[#E50914]' : ''
                }`}
              >
                <MoviePoster movie={m} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {loading ? (
        <Spinner label="Loading movies..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={load} />
      ) : (
        <>
          <section className="space-y-6">
            <div className="flex items-end justify-between">
              <div>
                <h2 className="text-2xl font-bold">Now Showing</h2>
                <p className="text-sm text-zinc-400">Grab tickets for today and upcoming screenings</p>
              </div>
              <Link to="/movies/now-showing" className="inline-flex items-center gap-1 text-sm font-semibold text-[#E50914] hover:underline">
                View all <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {nowShowing.map((m) => (
                <MovieCard key={m.id} movie={m} onBook={handleBook} />
              ))}
            </div>
          </section>

          <section className="space-y-6">
            <div className="flex items-end justify-between">
              <div>
                <h2 className="text-2xl font-bold">Coming Soon</h2>
                <p className="text-sm text-zinc-400">Upcoming releases heading to our theaters</p>
              </div>
              <Link to="/movies/upcoming" className="inline-flex items-center gap-1 text-sm font-semibold text-[#E50914] hover:underline">
                View all <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {upcoming.map((m) => (
                <MovieCard key={m.id} movie={m} onBook={handleBook} />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
