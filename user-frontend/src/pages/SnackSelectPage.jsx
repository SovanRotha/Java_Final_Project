import { useEffect, useState } from 'react';
import { ArrowLeft, Minus, Plus, Popcorn } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { snacksApi } from '../api/cinemaApi';
import { getErrorMessage } from '../api/client';
import Spinner, { ErrorMessage } from '../components/Spinner';
import StepProgress from '../components/StepProgress';
import { useBooking } from '../context/BookingContext';

export default function SnackSelectPage() {
  const { draft, ticketTotal, snackTotal, estimatedTotal, setSnackQty } = useBooking();
  const navigate = useNavigate();
  const [snacks, setSnacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    snacksApi.list()
      .then(setSnacks)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (!draft.showtime || draft.seats.length === 0) return <Navigate to="/book/seats" replace />;

  const getQty = (id) => draft.snacks.find((s) => s.snackItemId === id)?.quantity || 0;

  return (
    <div className="space-y-6">
      <StepProgress current={5} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/book/seats')} className="rounded-xl border border-zinc-800 bg-[#202027] p-2.5 hover:border-[#E50914]">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold">Snacks & Drinks (Optional)</h1>
            <p className="text-sm text-zinc-400">Add popcorn, nachos, or drinks to your booking</p>
          </div>
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8 grid gap-4 sm:grid-cols-2">
            {snacks.map((item) => {
              const qty = getQty(item.id);
              return (
                <div
                  key={item.id}
                  className={`flex items-center justify-between rounded-2xl border p-5 ${
                    qty > 0 ? 'border-[#E50914] bg-[#E50914]/10' : 'border-zinc-800 bg-[#202027]'
                  }`}
                >
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1 rounded-md bg-zinc-800 px-2 py-0.5 text-[11px] font-semibold text-zinc-300">
                      <Popcorn className="h-3 w-3 text-[#E50914]" /> {item.category}
                    </span>
                    <h3 className="font-bold text-white">{item.name}</h3>
                    <p className="text-xs text-zinc-400">Size: {item.size}</p>
                    <p className="text-base font-bold text-[#E50914]">${Number(item.price).toFixed(2)}</p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => setSnackQty(item, -1)}
                      disabled={qty === 0}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-700 bg-[#101014] hover:border-white disabled:opacity-40"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-6 text-center font-bold">{qty}</span>
                    <button
                      onClick={() => setSnackQty(item, 1)}
                      className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E50914] text-white hover:bg-red-700"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="lg:col-span-4 rounded-2xl border border-zinc-800 bg-[#202027] p-6 space-y-4 sticky top-24">
            <h2 className="text-lg font-bold">Order Summary</h2>
            <div className="space-y-2 text-sm border-b border-zinc-800 pb-4">
              <div className="flex justify-between"><span className="text-zinc-400">Tickets ({draft.seats.length})</span><span>${ticketTotal.toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-zinc-400">Snacks</span><span>${snackTotal.toFixed(2)}</span></div>
            </div>
            <div className="flex justify-between text-lg font-bold">
              <span>Estimated Total</span>
              <span className="text-2xl text-[#E50914]">${estimatedTotal.toFixed(2)}</span>
            </div>
            <button
              onClick={() => navigate('/book/checkout')}
              className="w-full rounded-xl bg-[#E50914] py-3 text-sm font-bold text-white hover:bg-red-700"
            >
              Continue to Checkout →
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
