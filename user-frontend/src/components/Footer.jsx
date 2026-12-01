import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="no-print border-t border-zinc-800 bg-[#101014] py-6 text-sm text-zinc-400">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
        <span>
          <strong className="text-white">Cine<span className="text-[#E50914]">Book</span></strong> · Simple Cinema Booking System
        </span>
        <div className="flex gap-5">
          <Link to="/movies" className="hover:text-white">Movies</Link>
          <Link to="/my-bookings" className="hover:text-white">My Bookings</Link>
          <a href="/admin/" className="text-zinc-300 hover:text-white">Admin Portal</a>
        </div>
      </div>
    </footer>
  );
}
