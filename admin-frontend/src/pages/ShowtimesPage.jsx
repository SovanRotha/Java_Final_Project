import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { hallsApi, moviesApi, showtimesApi } from '../api/adminApi';
import { getErrorMessage } from '../api/client';
import Badge from '../components/Badge';
import ConfirmDialog from '../components/ConfirmDialog';
import FormField, { inputCls } from '../components/FormField';
import Modal from '../components/Modal';
import Spinner from '../components/Spinner';
import { useToast } from '../context/ToastContext';

export default function ShowtimesPage() {
  const toast = useToast();
  const [showtimes, setShowtimes] = useState([]);
  const [movies, setMovies] = useState([]);
  const [halls, setHalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ movieId: '', hallId: '', showDate: '', startTime: '14:00' });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = () => {
    setLoading(true);
    Promise.all([showtimesApi.list(), moviesApi.list(), hallsApi.list()])
      .then(([s, m, h]) => {
        setShowtimes(s);
        setMovies(m);
        setHalls(h);
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    setEditing(null);
    setForm({ movieId: movies[0]?.id || '', hallId: halls[0]?.id || '', showDate: tomorrow, startTime: '14:00' });
    setModalOpen(true);
  };

  const openEdit = (s) => {
    setEditing(s);
    setForm({
      movieId: s.movieId,
      hallId: s.hallId,
      showDate: s.showDate,
      startTime: String(s.startTime).slice(0, 5),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.movieId || !form.hallId || !form.showDate || !form.startTime) {
      return toast.error('All fields are required');
    }
    const payload = {
      movieId: Number(form.movieId),
      hallId: Number(form.hallId),
      showDate: form.showDate,
      startTime: form.startTime.length === 5 ? `${form.startTime}:00` : form.startTime,
    };
    try {
      if (editing) {
        await showtimesApi.update(editing.id, payload);
        toast.success('Showtime updated');
      } else {
        await showtimesApi.create(payload);
        toast.success('Showtime added');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    try {
      await showtimesApi.remove(deleteTarget.id);
      toast.success('Showtime deleted');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Showtime Management</h2>
          <p className="text-sm text-zinc-400">Assign movies and halls to dates and times</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 rounded-xl bg-[#E50914] px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
          <Plus className="h-4 w-4" /> Add Showtime
        </button>
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-[#202027]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-800 text-xs uppercase text-zinc-400">
              <tr>
                <th className="px-5 py-3.5">Movie</th>
                <th className="px-5 py-3.5">Cinema & Hall</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Time</th>
                <th className="px-5 py-3.5">Price</th>
                <th className="px-5 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {showtimes.map((s) => (
                <tr key={s.id} className="hover:bg-zinc-800/40">
                  <td className="px-5 py-3.5 font-semibold text-white">{s.movieTitle}</td>
                  <td className="px-5 py-3.5 text-zinc-300">
                    {s.cinemaName} · {s.hallName} <Badge value={s.hallType} />
                  </td>
                  <td className="px-5 py-3.5 text-zinc-300">{s.showDate}</td>
                  <td className="px-5 py-3.5 text-zinc-300">{String(s.startTime).slice(0, 5)}</td>
                  <td className="px-5 py-3.5 font-semibold text-[#E50914]">${Number(s.ticketPrice).toFixed(2)}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(s)} className="rounded-lg border border-zinc-700 p-1.5 text-zinc-300 hover:border-white">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button onClick={() => setDeleteTarget(s)} className="rounded-lg border border-red-800 p-1.5 text-red-400 hover:bg-red-950">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} title={editing ? 'Edit Showtime' : 'Add Showtime'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          <FormField label="Movie" required>
            <select className={inputCls} value={form.movieId} onChange={(e) => setForm({ ...form, movieId: e.target.value })}>
              {movies.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
            </select>
          </FormField>
          <FormField label="Cinema & Hall" required>
            <select className={inputCls} value={form.hallId} onChange={(e) => setForm({ ...form, hallId: e.target.value })}>
              {halls.map((h) => <option key={h.id} value={h.id}>{h.cinemaName} — {h.name} ({h.type})</option>)}
            </select>
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Date" required>
              <input type="date" className={inputCls} value={form.showDate} onChange={(e) => setForm({ ...form, showDate: e.target.value })} />
            </FormField>
            <FormField label="Start Time" required>
              <input type="time" className={inputCls} value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
            </FormField>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-zinc-700 px-4 py-2 text-sm">Cancel</button>
            <button type="submit" className="rounded-xl bg-[#E50914] px-4 py-2 text-sm font-semibold text-white">Save Showtime</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Showtime"
        message={`Delete "${deleteTarget?.movieTitle}" on ${deleteTarget?.showDate}?`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
