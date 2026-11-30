export default function BarChart({ data = [], emptyText = 'No revenue data yet.' }) {
  if (!data || data.length === 0) {
    return <p className="py-10 text-center text-sm text-zinc-500">{emptyText}</p>;
  }
  const max = Math.max(...data.map((d) => Number(d.revenue || 0)), 1);

  return (
    <div className="space-y-3">
      {data.map((item) => {
        const val = Number(item.revenue || 0);
        const pct = Math.max(4, Math.round((val / max) * 100));
        return (
          <div key={item.period} className="space-y-1">
            <div className="flex justify-between text-xs font-medium text-zinc-600">
              <span>{item.period}</span>
              <span className="text-zinc-900 font-semibold">
                ${val.toFixed(2)} ({item.paymentsCount} paid)
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-zinc-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#E50914] to-rose-500 transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
