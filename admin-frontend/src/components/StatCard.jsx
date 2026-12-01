export default function StatCard({ title, value, icon: Icon }) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-[#202027] p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-zinc-400">{title}</p>
          <p className="mt-2 text-3xl font-extrabold text-white">{value}</p>
        </div>
        {Icon && (
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E50914]/15 text-[#E50914]">
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
