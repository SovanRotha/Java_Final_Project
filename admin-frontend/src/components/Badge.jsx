const STYLES = {
  NOW_SHOWING: 'bg-emerald-100 text-emerald-700',
  UPCOMING: 'bg-amber-100 text-amber-700',
  ARCHIVED: 'bg-zinc-200 text-zinc-700',
  ACTIVE: 'bg-emerald-100 text-emerald-700',
  SUSPENDED: 'bg-red-100 text-red-700',
  CONFIRMED: 'bg-emerald-100 text-emerald-700',
  CANCELLED: 'bg-red-100 text-red-700',
  PAID: 'bg-emerald-100 text-emerald-700',
  PENDING: 'bg-amber-100 text-amber-700',
  FAILED: 'bg-red-100 text-red-700',
  REFUNDED: 'bg-purple-100 text-purple-700',
  ADMIN: 'bg-red-100 text-red-700',
  USER: 'bg-blue-100 text-blue-700',
  VIP: 'bg-amber-100 text-amber-800',
  IMAX: 'bg-indigo-100 text-indigo-700',
};

export default function Badge({ value, className = '' }) {
  const style = STYLES[value] || 'bg-zinc-100 text-zinc-700';
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${style} ${className}`}>
      {String(value || '—').replace(/_/g, ' ')}
    </span>
  );
}
