import { useEffect, useMemo, useState } from 'react';
import { Grid, Plus, Trash2 } from 'lucide-react';
import { hallsApi, seatsApi } from '../api/adminApi';
import { getErrorMessage } from '../api/client';
import ConfirmDialog from '../components/ConfirmDialog';
import FormField, { inputCls } from '../components/FormField';
import Modal from '../components/Modal';
import Spinner from '../components/Spinner';
import { useToast } from '../context/ToastContext';

export default function SeatsPage() {
  const toast = useToast();
  const [halls, setHalls] = useState([]);
  const [selectedHallId, setSelectedHallId] = useState('');
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seatModal, setSeatModal] = useState(false);
  const [genModal, setGenModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [seatForm, setSeatForm] = useState({ rowLabel: 'A', seatNumber: 1, seatLabel: '' });
  const [genForm, setGenForm] = useState({ rows: 4, seatsPerRow: 6, vipNaming: false });
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    hallsApi.list()
      .then((list) => {
        setHalls(list);
        if (list.length > 0) setSelectedHallId(String(list[0].id));
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const loadSeats = (hallId) => {
    if (!hallId) return;
    seatsApi.byHall(hallId)
      .then(setSeats)
      .catch((err) => toast.error(getErrorMessage(err)));
  };

  useEffect(() => {
    if (selectedHallId) loadSeats(selectedHallId);
  }, [selectedHallId]);

  const rowsGrouped = useMemo(() => {
    const groups = new Map();
    for (const s of seats) {
      if (!groups.has(s.rowLabel)) groups.set(s.rowLabel, []);
      groups.get(s.rowLabel).push(s);
    }
    return [...groups.entries()];
  }, [seats]);

  const handleSaveSeat = async (e) => {
    e.preventDefault();
    const payload = {
      hallId: Number(selectedHallId),
      rowLabel: seatForm.rowLabel.trim().toUpperCase(),
      seatNumber: Number(seatForm.seatNumber),
      seatLabel: seatForm.seatLabel.trim().toUpperCase() || null,
    };
    try {
      if (editing) {
        await seatsApi.update(editing.id, payload);
        toast.success('Seat updated');
      } else {
        await seatsApi.create(payload);
        toast.success('Seat created');
      }
      setSeatModal(false);
      loadSeats(selectedHallId);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    try {
      await seatsApi.generate({
        hallId: Number(selectedHallId),
        rows: Number(genForm.rows),
        seatsPerRow: Number(genForm.seatsPerRow),
        vipNaming: Boolean(genForm.vipNaming),
      });
      toast.success('Seat layout generated');
      setGenModal(false);
      loadSeats(selectedHallId);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    try {
      await seatsApi.remove(deleteTarget.id);
      toast.success('Seat deleted');
      setDeleteTarget(null);
      loadSeats(selectedHallId);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900">Seat Layout Management</h2>
          <p className="text-sm text-zinc-500">Select a hall to inspect, add, edit, or generate seats</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => { setEditing(null); setSeatForm({ rowLabel: 'A', seatNumber: 1, seatLabel: '' }); setSeatModal(true); }}
            disabled={!selectedHallId}
            className="flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-50"
          >
            <Plus className="h-4 w-4" /> Add Seat
          </button>
          <button
            onClick={() => setGenModal(true)}
            disabled={!selectedHallId}
            className="flex items-center gap-2 rounded-xl bg-[#E50914] px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            <Grid className="h-4 w-4" /> Generate Grid
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <select
            value={selectedHallId}
            onChange={(e) => setSelectedHallId(e.target.value)}
            className="rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm font-medium outline-none focus:border-[#E50914]"
          >
            {halls.map((h) => (
              <option key={h.id} value={h.id}>
                {h.cinemaName} — {h.name} ({h.type})
              </option>
            ))}
          </select>
          <span className="text-sm text-zinc-500">{seats.length} seats configured</span>
        </div>

        <div className="rounded-xl bg-[#101014] p-6 text-white">
          <div className="mx-auto mb-8 w-3/4 border-t-4 border-[#E50914] pt-2 text-center text-xs tracking-[0.4em] text-zinc-400">
            SCREEN
          </div>

          {rowsGrouped.length === 0 ? (
            <p className="py-10 text-center text-sm text-zinc-400">No seats in this hall yet. Use Add Seat or Generate Grid.</p>
          ) : (
            <div className="space-y-3 overflow-x-auto">
              {rowsGrouped.map(([rowLabel, rowSeats]) => (
                <div key={rowLabel} className="flex items-center justify-center gap-2.5">
                  <span className="w-6 text-center text-xs font-bold text-zinc-400">{rowLabel}</span>
                  {rowSeats.map((s) => (
                    <div key={s.id} className="group relative">
                      <button
                        type="button"
                        onClick={() => {
                          setEditing(s);
                          setSeatForm({ rowLabel: s.rowLabel, seatNumber: s.seatNumber, seatLabel: s.seatLabel });
                          setSeatModal(true);
                        }}
                        className="h-10 min-w-12 rounded-lg bg-emerald-600 px-2 text-xs font-bold text-white hover:bg-emerald-500"
                      >
                        {s.seatLabel}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(s)}
                        title="Delete seat"
                        className="absolute -right-1.5 -top-1.5 hidden h-5 w-5 items-center justify-center rounded-full bg-red-600 text-[10px] text-white group-hover:flex"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal open={seatModal} title={editing ? `Edit Seat ${editing.seatLabel}` : 'Add Seat'} onClose={() => setSeatModal(false)}>
        <form onSubmit={handleSaveSeat} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Row Label" required>
              <input maxLength={2} className={inputCls} value={seatForm.rowLabel} onChange={(e) => setSeatForm({ ...seatForm, rowLabel: e.target.value })} />
            </FormField>
            <FormField label="Seat Number" required>
              <input type="number" min="1" className={inputCls} value={seatForm.seatNumber} onChange={(e) => setSeatForm({ ...seatForm, seatNumber: e.target.value })} />
            </FormField>
          </div>
          <FormField label="Seat Label (optional, defaults to Row+Number)">
            <input maxLength={6} className={inputCls} value={seatForm.seatLabel} onChange={(e) => setSeatForm({ ...seatForm, seatLabel: e.target.value })} placeholder="A1" />
          </FormField>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setSeatModal(false)} className="rounded-xl border border-zinc-300 px-4 py-2 text-sm">Cancel</button>
            <button type="submit" className="rounded-xl bg-[#E50914] px-4 py-2 text-sm font-semibold text-white">Save Seat</button>
          </div>
        </form>
      </Modal>

      <Modal open={genModal} title="Generate Seat Grid" onClose={() => setGenModal(false)}>
        <form onSubmit={handleGenerate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Rows" required>
              <input type="number" min="1" max="15" className={inputCls} value={genForm.rows} onChange={(e) => setGenForm({ ...genForm, rows: e.target.value })} />
            </FormField>
            <FormField label="Seats per Row" required>
              <input type="number" min="1" max="20" className={inputCls} value={genForm.seatsPerRow} onChange={(e) => setGenForm({ ...genForm, seatsPerRow: e.target.value })} />
            </FormField>
          </div>
          <label className="flex items-center gap-2 text-sm text-zinc-700">
            <input type="checkbox" checked={genForm.vipNaming} onChange={(e) => setGenForm({ ...genForm, vipNaming: e.target.checked })} />
            Use VIP numbering (V1, V2, ...)
          </label>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setGenModal(false)} className="rounded-xl border border-zinc-300 px-4 py-2 text-sm">Cancel</button>
            <button type="submit" className="rounded-xl bg-[#E50914] px-4 py-2 text-sm font-semibold text-white">Generate</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Seat"
        message={`Delete seat "${deleteTarget?.seatLabel}"?`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
