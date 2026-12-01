import { Clock, Film } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

export function MoviePoster({ movie, className = 'aspect-[2/3]' }) {
  const [failed, setFailed] = useState(false);

  if (movie?.posterUrl && !failed) {
    return (
      <img
        src={movie.posterUrl}
        alt={movie.title}
        onError={() => setFailed(true)}
        className={`w-full object-cover bg-zinc-900 ${className}`}
      />
    );
  }

  return (
    <div className={`flex w-full flex-col items-center justify-center bg-gradient-to-br from-[#2b0b12] via-[#1c1c24] to-[#101014] p-4 text-center ${className}`}>
      <Film className="h-12 w-12 text-[#E50914] mb-3" />
      <span className="font-bold text-sm uppercase tracking-wide text-white">{movie?.title}</span>
    </div>
  );
}

export default function MovieCard({ movie }) {
  const isNow = movie.status === 'NOW_SHOWING';

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-[#202027] transition-transform hover:-translate-y-1 hover:border-[#E50914]">
      <Link to={`/movies/${movie.id}`} className="relative">
        <MoviePoster movie={movie} />
        <span
          className={`absolute left-3 top-3 rounded-lg px-2.5 py-1 text-[11px] font-bold uppercase ${
            isNow ? 'bg-[#E50914] text-white' : 'bg-amber-400 text-black'
          }`}
        >
          {movie.status.replace('_', ' ')}
        </span>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <Link to={`/movies/${movie.id}`} className="text-lg font-bold text-white hover:text-[#E50914] line-clamp-1">
          {movie.title}
        </Link>
        <p className="text-xs text-zinc-400">{movie.genre}</p>
        <p className="flex items-center gap-1.5 text-xs text-zinc-400">
          <Clock className="h-3.5 w-3.5 text-[#E50914]" /> {movie.durationMin} min
        </p>

        <div className="mt-auto pt-3 flex gap-2">
          <Link
            to={`/movies/${movie.id}`}
            className="flex-1 rounded-xl border border-zinc-700 py-2 text-center text-xs font-semibold text-zinc-200 hover:border-white"
          >
            Details
          </Link>
          {isNow && (
            <Link
              to={`/book/${movie.id}`}
              className="flex-1 rounded-xl bg-[#E50914] py-2 text-center text-xs font-semibold text-white hover:bg-red-700"
            >
              Book Ticket
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
