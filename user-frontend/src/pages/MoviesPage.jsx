import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { moviesApi } from '../api/cinemaApi';
import { getErrorMessage } from '../api/client';
import MovieCard from '../components/MovieCard';
import Spinner, { ErrorMessage } from '../components/Spinner';

export default function MoviesPage() {
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = (query = '') => {
    setLoading(true);
    setError('');
    moviesApi.list(query ? { search: query } : {})
      .then(setMovies)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    load(search.trim());
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Movie List</h1>
          <p className="text-sm text-zinc-400">Search movies by title and check their status</p>
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-zinc-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title..."
              className="rounded-xl border border-zinc-700 bg-[#202027] py-2 pl-10 pr-4 text-sm text-white outline-none focus:border-[#E50914]"
            />
          </div>
          <button type="submit" className="rounded-xl bg-[#E50914] px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">
            Search
          </button>
        </form>
      </div>

      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorMessage message={error} onRetry={() => load(search)} />
      ) : movies.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-[#202027] p-12 text-center text-zinc-400">
          No movies found.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {movies.map((m) => (
            <MovieCard key={m.id} movie={m} />
          ))}
        </div>
      )}
    </div>
  );
}
