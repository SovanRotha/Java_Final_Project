import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="no-print border-t border-zinc-800 bg-[#101014] py-8 text-sm text-zinc-400">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="font-bold text-white">Cine<span className="text-[#E50914]">Book</span></span>
          <span>· Cinema Ticket Booking System</span>
        </div>
        <div className="flex gap-5">
          <Link to="/movies/now-showing" className="hover:text-white">Now Showing</Link>
          <Link to="/movies/upcoming" className="hover:text-white">Upcoming</Link>
          <Link to="/my-bookings" className="hover:text-white">My Bookings</Link>
          <a href="/admin/" className="hover:text-white text-zinc-300">Admin Portal</a>
        </div>
      </div>
    </footer>
  );
}
