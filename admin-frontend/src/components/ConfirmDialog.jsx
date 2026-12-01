import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';

export default function ConfirmDialog({ open, title = 'Confirm', message, confirmLabel = 'Confirm', onConfirm, onCancel }) {
  return (
    <Modal open={open} title={title} onClose={onCancel} maxWidth="max-w-md">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-500/20 text-[#E50914]">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <p className="text-sm text-zinc-300 pt-1">{message}</p>
      </div>
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" onClick={onCancel} className="rounded-xl border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-300 hover:border-white">
          Back
        </button>
        <button type="button" onClick={onConfirm} className="rounded-xl bg-[#E50914] px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
