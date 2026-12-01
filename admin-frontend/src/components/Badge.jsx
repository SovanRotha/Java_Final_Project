const STYLES = {
  NOW_SHOWING: 'bg-emerald-500/20 text-emerald-400',
  UPCOMING: 'bg-amber-500/20 text-amber-300',
  CONFIRMED: 'bg-emerald-500/20 text-emerald-400',
  CANCELLED: 'bg-red-500/20 text-red-400',
  VIP: 'bg-amber-500/20 text-amber-300',
  '3D': 'bg-blue-500/20 text-blue-300',
  '2D': 'bg-zinc-700 text-zinc-200',
};

export default function Badge({ value }) {
  const style = STYLES[value] || 'bg-zinc-800 text-zinc-300';
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${style}`}>
      {String(value || '—').replace(/_/g, ' ')}
    </span>
  );
}
