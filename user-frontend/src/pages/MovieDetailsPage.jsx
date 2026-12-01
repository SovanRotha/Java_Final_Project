import { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, Clock, Tag, Ticket } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { moviesApi } from '../api/cinemaApi';
import { getErrorMessage } from '../api/client';
import { MoviePoster } from '../components/MovieCard';
import Spinner, { ErrorMessage } from '../components/Spinner';

export default function MovieDetailsPage() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    moviesApi.getById(id)
      .then(setMovie)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Spinner />;
  if (error) return <ErrorMessage message={error} />;

  return (
    <div className="space-y-6">
      <Link to="/movies" className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white">
        <ArrowLeft className="h-4 w-4" /> Back to Movie List
      </Link>

      <div className="grid gap-8 rounded-3xl border border-zinc-800 bg-[#202027] p-6 sm:p-10 md:grid-cols-12">
        <div className="md:col-span-4 overflow-hidden rounded-2xl border border-zinc-700">
          <MoviePoster movie={movie} />
        </div>

        <div className="md:col-span-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <span className={`inline-block rounded-lg px-3 py-1 text-xs font-bold ${movie.status === 'NOW_SHOWING' ? 'bg-[#E50914] text-white' : 'bg-amber-400 text-black'}`}>
              {movie.status.replace('_', ' ')}
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold">{movie.title}</h1>
            <div className="flex flex-wrap gap-5 text-sm text-zinc-300">
              <span className="flex items-center gap-1.5"><Tag className="h-4 w-4 text-[#E50914]" /> Genre: {movie.genre}</span>
              <span className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-[#E50914]" /> Duration: {movie.durationMin} min</span>
              {movie.releaseDate && (
                <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4 text-[#E50914]" /> Release: {movie.releaseDate}</span>
              )}
            </div>
            <p className="text-zinc-300 leading-relaxed">{movie.description || 'No description provided.'}</p>
          </div>

          <div className="border-t border-zinc-800 pt-6">
            {movie.status === 'NOW_SHOWING' ? (
              <Link
                to={`/book/${movie.id}`}
                className="inline-flex items-center gap-2 rounded-xl bg-[#E50914] px-7 py-3 text-sm font-bold text-white hover:bg-red-700"
              >
                <Ticket className="h-4 w-4" /> Book Ticket
              </Link>
            ) : (
              <span className="rounded-xl border border-zinc-700 px-5 py-2.5 text-sm text-zinc-400">
                Coming soon — tickets not open yet
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
