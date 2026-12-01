import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Search, X } from 'lucide-react';
import { moviesApi } from '../api/cinemaApi';
import { getErrorMessage } from '../api/client';
import MovieCard from '../components/MovieCard';
import Spinner, { ErrorMessage } from '../components/Spinner';

export default function MoviesPage() {
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');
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

  const counts = useMemo(() => ({
    ALL: movies.length,
    NOW_SHOWING: movies.filter((m) => m.status === 'NOW_SHOWING').length,
    UPCOMING: movies.filter((m) => m.status === 'UPCOMING').length,
  }), [movies]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return movies.filter((m) => {
      if (filter !== 'ALL' && m.status !== filter) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        (m.genre && m.genre.toLowerCase().includes(q))
      );
    });
  }, [movies, search, filter]);

  const filters = [
    { id: 'ALL', label: `All (${counts.ALL})` },
    { id: 'NOW_SHOWING', label: `Now Showing (${counts.NOW_SHOWING})` },
    { id: 'UPCOMING', label: `Upcoming (${counts.UPCOMING})` },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.07] pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Movie Catalog</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Showing {visible.length} of {movies.length} movies
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#202027] p-1">
            {filters.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  filter === f.id
                    ? 'bg-[#E50914] text-white shadow-xs'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-zinc-400" />
            <input
              value={search}
              maxLength={80}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or genre..."
              aria-label="Search movies by title or genre"
              className="w-60 rounded-xl border border-white/[0.1] bg-[#202027] py-2 pl-10 pr-8 text-sm text-white outline-none transition-colors focus:border-[#E50914]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-2.5 text-zinc-400 hover:text-white"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorMessage message={error} onRetry={load} />
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#202027]/60 p-14 text-center space-y-4">
          <p className="text-base font-semibold text-zinc-200">No matching movies found</p>
          <p className="text-xs text-zinc-400">Try clearing your search or switching the status filter.</p>
          <button
            type="button"
            onClick={() => { setSearch(''); setFilter('ALL'); }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] px-4 py-2 text-xs font-semibold text-white hover:border-white/35"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((m) => (
            <MovieCard key={m.id} movie={m} />
          ))}
        </div>
      )}
    </div>
  );
}
