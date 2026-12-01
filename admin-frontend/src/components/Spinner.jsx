export default function Spinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-zinc-500">
      <div className="h-8 w-8 animate-spin rounded-full border-3 border-zinc-200 border-t-[#E50914]" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
