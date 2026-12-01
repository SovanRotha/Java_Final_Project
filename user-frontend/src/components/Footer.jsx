import { Clapperboard } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="no-print mt-16 border-t border-white/[0.07] bg-[#101014]/90 py-8 text-sm text-zinc-400">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E50914]/15 text-[#E50914]">
            <Clapperboard className="h-3.5 w-3.5" />
          </span>
          <span>
            <strong className="text-white">Cine<span className="text-[#E50914]">Book</span></strong>
            <span className="text-zinc-500"> · Cinema Ticket Booking</span>
          </span>
        </div>
        <div className="flex items-center gap-6 text-xs font-medium">
          <Link to="/movies" className="transition-colors hover:text-white">Movies</Link>
          <Link to="/my-bookings" className="transition-colors hover:text-white">My Bookings</Link>
          <a href="/admin/" className="rounded-lg border border-white/[0.08] bg-[#202027] px-3 py-1.5 text-zinc-300 transition-colors hover:border-white/25 hover:text-white">
            Admin Portal →
          </a>
        </div>
      </div>
    </footer>
  );
}
