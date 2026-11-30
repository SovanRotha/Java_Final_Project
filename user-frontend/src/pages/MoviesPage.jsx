import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { moviesApi } from '../api/cinemaApi';
import { getErrorMessage } from '../api/client';
import MovieCard from '../components/MovieCard';
import Spinner, { ErrorMessage } from '../components/Spinner';
import { useBooking } from '../context/BookingContext';

export default function MoviesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { setMovie } = useBooking();
  const navigate = useNavigate();

  const fetchMovies = (q = search, st = status) => {
    setLoading(true);
    setError('');
    const params = {};
    if (q.trim()) params.search = q.trim();
    if (st) params.status = st;
    moviesApi.list(params)
      .then(setMovies)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchMovies();
  }, [status]);

  const handleSearch = (e) => {
    e.preventDefault();
    const next = {};
    if (search.trim()) next.search = search.trim();
    if (status) next.status = status;
    setSearchParams(next);
    fetchMovies(search, status);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">All Movies</h1>
          <p className="text-sm text-zinc-400">Search by title or filter by screening status</p>
        </div>

        <form onSubmit={handleSearch} className="flex flex-wrap gap-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-zinc-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title..."
              className="rounded-xl border border-zinc-700 bg-[#202027] py-2 pl-10 pr-4 text-sm text-white outline-none focus:border-[#E50914]"
            />
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border border-zinc-700 bg-[#202027] px-3.5 py-2 text-sm text-white outline-none focus:border-[#E50914]"
          >
            <option value="">All Statuses</option>
            <option value="NOW_SHOWING">Now Showing</option>
            <option value="UPCOMING">Upcoming</option>
            <option value="ARCHIVED">Archived</option>
          </select>
          <button type="submit" className="rounded-xl bg-[#E50914] px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">
            Search
          </button>
        </form>
      </div>

      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorMessage message={error} onRetry={() => fetchMovies()} />
      ) : movies.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-[#202027] p-12 text-center text-zinc-400">
          No movies match your search.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {movies.map((m) => (
            <MovieCard
              key={m.id}
              movie={m}
              onBook={(movie) => {
                setMovie(movie);
                navigate('/book/cinemas');
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
