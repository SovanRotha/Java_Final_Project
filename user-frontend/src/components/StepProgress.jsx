const STEPS = ['Movie', 'Cinema', 'Showtime', 'Seats', 'Snacks', 'Checkout', 'Payment', 'Ticket'];

export default function StepProgress({ current }) {
  return (
    <div className="no-print mb-8 overflow-x-auto pb-2">
      <div className="flex items-center min-w-[640px]">
        {STEPS.map((label, idx) => {
          const stepNum = idx + 1;
          const done = stepNum < current;
          const active = stepNum === current;
          return (
            <div key={label} className="flex items-center flex-1 last:flex-none">
              <div className="flex items-center gap-2 whitespace-nowrap">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold border ${
                    done
                      ? 'bg-[#E50914] border-[#E50914] text-white'
                      : active
                      ? 'border-[#E50914] text-[#E50914] bg-[#E50914]/15'
                      : 'border-zinc-700 bg-[#202027] text-zinc-500'
                  }`}
                >
                  {done ? '✓' : stepNum}
                </span>
                <span className={`text-xs font-medium ${done || active ? 'text-white' : 'text-zinc-500'}`}>
                  {label}
                </span>
              </div>
              {idx < STEPS.length - 1 && (
                <div className={`mx-2 h-0.5 flex-1 ${done ? 'bg-[#E50914]' : 'bg-zinc-800'}`} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
