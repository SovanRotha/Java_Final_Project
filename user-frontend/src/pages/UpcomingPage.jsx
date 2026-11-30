import { useEffect, useState } from 'react';
import { moviesApi } from '../api/cinemaApi';
import { getErrorMessage } from '../api/client';
import MovieCard from '../components/MovieCard';
import Spinner, { ErrorMessage } from '../components/Spinner';

export default function UpcomingPage() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    moviesApi.upcoming()
      .then(setMovies)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Upcoming Movies</h1>
        <p className="text-sm text-zinc-400">Coming soon to CineBook theaters</p>
      </div>
      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorMessage message={error} onRetry={load} />
      ) : movies.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-[#202027] p-12 text-center text-zinc-400">
          No upcoming movies announced yet.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {movies.map((m) => (
            <MovieCard key={m.id} movie={m} onBook={() => {}} />
          ))}
        </div>
      )}
    </div>
  );
}
