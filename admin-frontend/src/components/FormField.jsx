export default function FormField({ label, required, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-medium text-zinc-300">
          {label} {required && <span className="text-[#E50914]">*</span>}
        </label>
      )}
      {children}
    </div>
  );
}

export const inputCls =
  'w-full rounded-xl border border-zinc-700 bg-[#101014] px-3.5 py-2 text-sm text-white outline-none focus:border-[#E50914]';
