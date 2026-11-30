import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { moviesApi } from '../api/cinemaApi';
import { getErrorMessage } from '../api/client';
import MovieCard from '../components/MovieCard';
import Spinner, { ErrorMessage } from '../components/Spinner';
import { useBooking } from '../context/BookingContext';

export default function NowShowingPage() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { setMovie } = useBooking();
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    moviesApi.nowShowing()
      .then(setMovies)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Now Showing</h1>
        <p className="text-sm text-zinc-400">Movies available for ticket booking right now</p>
      </div>
      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorMessage message={error} onRetry={load} />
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
