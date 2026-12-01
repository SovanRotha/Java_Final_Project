export default function FormField({ label, required, error, hint, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            {label} {required && <span className="text-[#E50914]">*</span>}
          </label>
          {hint && <span className="text-[11px] text-zinc-500">{hint}</span>}
        </div>
      )}
      {children}
      {error && <p className="text-xs font-medium text-red-400">{error}</p>}
    </div>
  );
}

export const inputCls =
  'w-full rounded-xl border border-white/[0.1] bg-[#101014] px-3.5 py-2.5 text-sm text-white outline-none transition-colors focus:border-[#E50914]';

export function fieldInputCls(hasError) {
  return hasError
    ? 'w-full rounded-xl border border-red-500 bg-[#101014] px-3.5 py-2.5 text-sm text-white outline-none'
    : inputCls;
}
