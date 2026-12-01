import { ArrowUpRight, Clock, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

const POSTER_THEMES = [
  'from-[#3b0a14] via-[#1b1326] to-[#101014]',
  'from-[#1e1b4b] via-[#2a0f21] to-[#101014]',
  'from-[#3a1d08] via-[#1c1924] to-[#101014]',
  'from-[#0f292e] via-[#1a1625] to-[#101014]',
];

export function MoviePoster({ movie, className = 'aspect-[2/3]' }) {
  const [failed, setFailed] = useState(false);
  const url = movie?.posterUrl || '';
  const isPlaceholder = url.includes('placehold.co');

  if (url && !isPlaceholder && !failed) {
    return (
      <img
        src={url}
        alt={movie.title}
        onError={() => setFailed(true)}
        className={`w-full object-cover bg-zinc-900 ${className}`}
      />
    );
  }

  const theme = POSTER_THEMES[(movie?.id || 0) % POSTER_THEMES.length];

  return (
    <div className={`relative flex w-full flex-col justify-between overflow-hidden bg-gradient-to-br ${theme} p-5 ${className}`}>
      <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#E50914]/25 blur-2xl" />
      <div className="relative flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-400">
        <span>CineBook Feature</span>
        {movie?.durationMin && <span className="font-mono-num">{movie.durationMin}m</span>}
      </div>

      <div className="relative my-auto py-4">
        <div className="mb-2 h-0.5 w-8 bg-[#E50914]" />
        <p className="text-xl font-extrabold leading-tight tracking-tight text-white line-clamp-3">
          {movie?.title}
        </p>
        {movie?.genre && (
          <p className="mt-2 text-xs font-medium text-zinc-300/80">{movie.genre}</p>
        )}
      </div>

      <div className="relative flex items-center justify-between border-t border-white/10 pt-2.5 text-[10px] tracking-wider uppercase text-zinc-400">
        <span>Dolby Digital</span>
        <Sparkles className="h-3 w-3 text-[#E50914]" />
      </div>
    </div>
  );
}

export default function MovieCard({ movie }) {
  const isNow = movie.status === 'NOW_SHOWING';

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#202027]/90 transition-all duration-200 hover:-translate-y-1 hover:border-[#E50914]/60 hover:shadow-2xl hover:shadow-black/60">
      <Link to={`/movies/${movie.id}`} className="relative overflow-hidden">
        <div className="transition-transform duration-300 group-hover:scale-[1.03]">
          <MoviePoster movie={movie} />
        </div>
        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur-md ${
            isNow
              ? 'bg-[#E50914]/95 text-white shadow-sm'
              : 'bg-amber-400/95 text-zinc-950'
          }`}
        >
          {isNow ? 'Now Showing' : 'Upcoming'}
        </span>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/movies/${movie.id}`} className="text-base font-bold text-white transition-colors group-hover:text-[#E50914] line-clamp-1">
            {movie.title}
          </Link>
        </div>

        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <span className="truncate">{movie.genre}</span>
          <span className="text-zinc-600">•</span>
          <span className="font-mono-num flex items-center gap-1 shrink-0">
            <Clock className="h-3 w-3 text-[#E50914]" /> {movie.durationMin}m
          </span>
        </div>

        <div className="mt-auto pt-3 flex gap-2">
          <Link
            to={`/movies/${movie.id}`}
            className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/[0.1] px-3.5 py-2 text-xs font-semibold text-zinc-300 transition-colors hover:border-white/30 hover:text-white"
          >
            Details <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          {isNow && (
            <Link
              to={`/book/${movie.id}`}
              className="flex-1 rounded-xl bg-[#E50914] py-2 text-center text-xs font-semibold text-white shadow-sm shadow-[#E50914]/25 transition-colors hover:bg-red-600"
            >
              Book Ticket
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
