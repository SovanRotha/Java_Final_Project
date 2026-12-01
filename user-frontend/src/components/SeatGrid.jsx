/**
 * Displays the cinema screen and seat grid:
 * - VIP hall: 2 rows × 4 seats (V1..V8)
 * - 2D/3D hall: 4 rows × 6 seats (A1..D6)
 */
export default function SeatGrid({ seats = [], selectedSeatIds = [], isVip = false, onSeatClick }) {
  // Split seats into rows (4 per row for VIP, 6 per row for standard)
  const perRow = isVip ? 4 : 6;
  const rows = [];
  for (let i = 0; i < seats.length; i += perRow) {
    rows.push(seats.slice(i, i + perRow));
  }

  return (
    <div className="rounded-2xl border border-zinc-800 bg-[#202027] p-6">
      <div className="mx-auto mb-8 max-w-md text-center">
        <div className="h-5 rounded-t-full border-t-4 border-[#E50914] bg-gradient-to-b from-[#E50914]/25 to-transparent" />
        <p className="text-[11px] tracking-[0.5em] text-zinc-400 -mt-1">SCREEN</p>
      </div>

      <div className="space-y-3 overflow-x-auto pb-2">
        {rows.map((rowSeats, rIdx) => (
          <div key={rIdx} className="flex items-center justify-center gap-2.5">
            {rowSeats.map((seat) => {
              const isSelected = selectedSeatIds.includes(seat.seatId);
              const colorCls = !seat.available
                ? 'bg-[#E50914] text-white opacity-80 cursor-not-allowed'
                : isSelected
                ? 'bg-yellow-400 text-black scale-105 shadow-md shadow-yellow-400/30'
                : 'bg-emerald-500 text-white hover:bg-emerald-400 hover:scale-105';

              return (
                <button
                  key={seat.seatId}
                  type="button"
                  onClick={() => onSeatClick(seat)}
                  className={`rounded-t-xl rounded-b-md font-bold transition-all ${
                    isVip ? 'h-14 w-16 text-sm' : 'h-10 w-12 text-xs'
                  } ${colorCls}`}
                >
                  {seat.seatLabel}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-6 text-xs text-zinc-300">
        <span className="flex items-center gap-2"><i className="h-4 w-4 rounded bg-emerald-500 inline-block" /> Available</span>
        <span className="flex items-center gap-2"><i className="h-4 w-4 rounded bg-[#E50914] inline-block" /> Booked</span>
        <span className="flex items-center gap-2"><i className="h-4 w-4 rounded bg-yellow-400 inline-block" /> Selected</span>
      </div>
    </div>
  );
}
