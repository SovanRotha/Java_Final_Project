import { useMemo } from 'react';

export default function SeatGrid({ seats = [], selectedSeatIds = [], isVip = false, onSeatClick }) {
  const rows = useMemo(() => {
    const map = new Map();
    for (const s of seats) {
      if (!map.has(s.rowLabel)) map.set(s.rowLabel, []);
      map.get(s.rowLabel).push(s);
    }
    return [...map.entries()];
  }, [seats]);

  return (
    <div className="rounded-2xl border border-zinc-800 bg-[#202027] p-6 sm:p-8">
      <div className="mx-auto mb-10 max-w-md text-center">
        <div className="h-6 rounded-t-full border-t-4 border-[#E50914] bg-gradient-to-b from-[#E50914]/25 to-transparent" />
        <p className="text-[11px] tracking-[0.5em] text-zinc-400 -mt-2">SCREEN</p>
      </div>

      <div className="space-y-3 overflow-x-auto pb-2">
        {rows.map(([rowLabel, rowSeats]) => {
          const splitIndex = Math.floor(rowSeats.length / 2);
          return (
            <div key={rowLabel} className="flex items-center justify-center gap-2">
              <span className="w-6 text-center text-xs font-bold text-zinc-500">{rowLabel}</span>
              {rowSeats.map((seat, idx) => {
                const isSelected = selectedSeatIds.includes(seat.seatId);
                const statusCls = !seat.available
                  ? 'bg-[#E50914] text-white opacity-75 cursor-not-allowed'
                  : isSelected
                  ? 'bg-yellow-400 text-black scale-105 shadow-lg shadow-yellow-400/30'
                  : 'bg-emerald-500 text-white hover:bg-emerald-400 hover:scale-105';

                return (
                  <div key={seat.seatId} className="flex items-center gap-2">
                    {idx === splitIndex && <div className="w-5" />}
                    <button
                      type="button"
                      onClick={() => onSeatClick(seat)}
                      className={`rounded-t-xl rounded-b-md font-bold transition-all ${
                        isVip ? 'h-14 w-16 text-sm' : 'h-10 w-11 text-xs'
                      } ${statusCls}`}
                    >
                      {seat.seatLabel}
                    </button>
                  </div>
                );
              })}
              <span className="w-6 text-center text-xs font-bold text-zinc-500">{rowLabel}</span>
            </div>
          );
        })}
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-6 text-xs text-zinc-300">
        <span className="flex items-center gap-2"><i className="h-4 w-4 rounded bg-emerald-500 inline-block" /> Available</span>
        <span className="flex items-center gap-2"><i className="h-4 w-4 rounded bg-[#E50914] inline-block" /> Booked</span>
        <span className="flex items-center gap-2"><i className="h-4 w-4 rounded bg-yellow-400 inline-block" /> Selected</span>
      </div>
    </div>
  );
}
