export default function StatCard({ title, value, subtitle, icon: Icon }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#202027]/90 p-6 transition-colors hover:border-white/[0.15]">
      <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#E50914]/10 blur-2xl" />
      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">{title}</p>
          <p className="font-mono-num mt-2.5 text-3xl font-extrabold text-white">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-zinc-500">{subtitle}</p>}
        </div>
        {Icon && (
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E50914]/30 bg-[#E50914]/15 text-[#E50914]">
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
