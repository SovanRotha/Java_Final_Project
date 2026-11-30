export default function Spinner({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3 text-zinc-400">
      <div className="h-9 w-9 animate-spin rounded-full border-3 border-zinc-700 border-t-[#E50914]" />
      <span className="text-sm">{label}</span>
    </div>
  );
}

export function ErrorMessage({ message, onRetry }) {
  return (
    <div className="rounded-2xl border border-red-800 bg-red-950/50 p-6 text-center text-red-200">
      <p className="text-sm">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="mt-4 rounded-xl bg-[#E50914] px-4 py-2 text-xs font-semibold text-white">
          Try Again
        </button>
      )}
    </div>
  );
}
