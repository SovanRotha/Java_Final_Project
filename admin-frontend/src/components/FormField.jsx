export default function FormField({ label, error, required, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-medium text-zinc-700">
          {label} {required && <span className="text-[#E50914]">*</span>}
        </label>
      )}
      {children}
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  );
}

export const inputCls =
  'w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm text-zinc-900 outline-none focus:border-[#E50914] focus:ring-2 focus:ring-red-100';
