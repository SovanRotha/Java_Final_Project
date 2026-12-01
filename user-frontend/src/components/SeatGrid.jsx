/**
 * Displays a realistic cinema screen arc and tactile seat grid:
 * - Green (#22c55e): Available
 * - Red (#E50914): Booked
 * - Yellow (#facc15): Selected
 */
export default function SeatGrid({ seats = [], selectedSeatIds = [], isVip = false, onSeatClick }) {
  const perRow = isVip ? 4 : 6;
  const rows = [];
  for (let i = 0; i < seats.length; i += perRow) {
    rows.push(seats.slice(i, i + perRow));
  }

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#202027] p-6 sm:p-8">
      {/* Curved glowing screen */}
      <div className="mx-auto mb-10 max-w-md text-center">
        <div className="h-6 rounded-t-[100%] border-t-[3px] border-[#E50914] bg-gradient-to-b from-[#E50914]/25 via-[#E50914]/5 to-transparent shadow-[0_-8px_24px_rgba(229,9,20,0.28)]" />
        <p className="mt-1 text-[10px] font-semibold tracking-[0.45em] text-zinc-500 uppercase">
          Cinema Screen
        </p>
      </div>

      {/* Seat rows with center aisle */}
      <div className="space-y-3 overflow-x-auto pb-2">
        {rows.map((rowSeats, rIdx) => {
          const rowTag = isVip ? `V` : rowSeats[0]?.seatLabel?.charAt(0) || '';
          const half = Math.floor(rowSeats.length / 2);

          return (
            <div key={rIdx} className="flex items-center justify-center gap-2">
              <span className="font-mono-num w-6 text-center text-xs font-semibold text-zinc-500">
                {rowTag}
              </span>

              {rowSeats.map((seat, idx) => {
                const isSelected = selectedSeatIds.includes(seat.seatId);
                const stateStyle = !seat.available
                  ? 'bg-[#E50914] text-white/90 opacity-75 cursor-not-allowed border-red-400/20'
                  : isSelected
                  ? 'bg-yellow-400 text-zinc-950 scale-105 shadow-lg shadow-yellow-400/25 border-yellow-200'
                  : 'bg-emerald-500 text-white hover:bg-emerald-400 hover:-translate-y-0.5 border-emerald-300/30';

                return (
                  <div key={seat.seatId} className="flex items-center gap-2">
                    {idx === half && <div className="w-4 sm:w-6" aria-hidden="true" />}
                    <button
                      type="button"
                      onClick={() => onSeatClick(seat)}
                      title={`Seat ${seat.seatLabel}`}
                      className={`font-mono-num relative rounded-t-xl rounded-b-md border-t font-bold transition-all duration-150 ${
                        isVip ? 'h-13 w-16 text-xs' : 'h-10 w-11 text-[11px]'
                      } ${stateStyle}`}
                    >
                      {seat.seatLabel}
                      <span className="pointer-events-none absolute inset-x-1.5 bottom-1 h-0.5 rounded-full bg-black/20" />
                    </button>
                  </div>
                );
              })}

              <span className="font-mono-num w-6 text-center text-xs font-semibold text-zinc-500">
                {rowTag}
              </span>
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-6 border-t border-white/[0.06] pt-5 text-xs font-medium text-zinc-300">
        <span className="flex items-center gap-2">
          <i className="inline-block h-3.5 w-3.5 rounded bg-emerald-500" /> Available
        </span>
        <span className="flex items-center gap-2">
          <i className="inline-block h-3.5 w-3.5 rounded bg-[#E50914]" /> Booked
        </span>
        <span className="flex items-center gap-2">
          <i className="inline-block h-3.5 w-3.5 rounded bg-yellow-400" /> Selected
        </span>
      </div>
    </div>
  );
}
