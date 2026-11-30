import { useEffect, useState } from 'react';
import { ArrowLeft, MapPin } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { cinemasApi } from '../api/cinemaApi';
import { getErrorMessage } from '../api/client';
import Spinner, { ErrorMessage } from '../components/Spinner';
import StepProgress from '../components/StepProgress';
import { useBooking } from '../context/BookingContext';

export default function CinemaSelectPage() {
  const { draft, setCinema } = useBooking();
  const navigate = useNavigate();
  const [cinemas, setCinemas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    cinemasApi.list()
      .then(setCinemas)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (!draft.movie) return <Navigate to="/movies/now-showing" replace />;

  const handleSelect = (cinema) => {
    setCinema(cinema);
    navigate('/book/showtimes');
  };

  return (
    <div className="space-y-6">
      <StepProgress current={2} />

      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="rounded-xl border border-zinc-800 bg-[#202027] p-2.5 hover:border-[#E50914]">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-2xl font-bold">Select Cinema Location</h1>
          <p className="text-sm text-zinc-400">Booking for <span className="text-white font-medium">{draft.movie.title}</span></p>
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : (
        <div className="grid gap-5 md:grid-cols-3">
          {cinemas.map((c) => {
            const selected = draft.cinema?.id === c.id;
            return (
              <div
                key={c.id}
                className={`flex flex-col justify-between rounded-2xl border p-6 transition-all ${
                  selected ? 'border-[#E50914] bg-[#E50914]/10' : 'border-zinc-800 bg-[#202027] hover:border-zinc-600'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E50914]/15 text-[#E50914]">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-bold pt-1">{c.name}</h3>
                  <p className="text-sm text-zinc-400">{c.address}</p>
                </div>
                <button
                  onClick={() => handleSelect(c)}
                  className="mt-6 w-full rounded-xl bg-[#E50914] py-2.5 text-sm font-semibold text-white hover:bg-red-700"
                >
                  Select Location
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
