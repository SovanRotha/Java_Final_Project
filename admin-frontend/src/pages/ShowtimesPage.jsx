import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { hallsApi, moviesApi, showtimesApi } from '../api/adminApi';
import { getErrorMessage } from '../api/client';
import Badge from '../components/Badge';
import ConfirmDialog from '../components/ConfirmDialog';
import DataTable from '../components/DataTable';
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
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = () => {
    setLoading(true);
    Promise.all([showtimesApi.list(), moviesApi.list(), hallsApi.list()])
      .then(([s, m, h]) => {
        setShowtimes(s);
        setMovies(m.filter((x) => x.status !== 'ARCHIVED'));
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
    setSaving(true);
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
        toast.success('Showtime created');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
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

  const columns = [
    { header: 'Movie', render: (s) => <span className="font-semibold text-zinc-900">{s.movieTitle}</span> },
    { header: 'Cinema', key: 'cinemaName' },
    { header: 'Hall', render: (s) => <span className="flex items-center gap-2">{s.hallName} <Badge value={s.hallType} /></span> },
    { header: 'Date', key: 'showDate' },
    { header: 'Start Time', render: (s) => String(s.startTime).slice(0, 5) },
    { header: 'Price', render: (s) => `$${Number(s.ticketPrice).toFixed(2)}` },
    {
      header: 'Actions',
      render: (s) => (
        <div className="flex gap-2">
          <button onClick={() => openEdit(s)} className="rounded-lg border border-zinc-200 p-1.5 text-zinc-600 hover:bg-zinc-100">
            <Pencil className="h-4 w-4" />
          </button>
          <button onClick={() => setDeleteTarget(s)} className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900">Showtime Management</h2>
          <p className="text-sm text-zinc-500">Schedule movie screenings with automatic overlap checks</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 rounded-xl bg-[#E50914] px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
          <Plus className="h-4 w-4" /> Add Showtime
        </button>
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <DataTable columns={columns} data={showtimes} searchKeys={['movieTitle', 'cinemaName', 'hallName', 'showDate']} />
      )}

      <Modal open={modalOpen} title={editing ? 'Edit Showtime' : 'Add Showtime'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          <FormField label="Movie" required>
            <select className={inputCls} value={form.movieId} onChange={(e) => setForm({ ...form, movieId: e.target.value })}>
              {movies.map((m) => <option key={m.id} value={m.id}>{m.title} ({m.durationMin}m)</option>)}
            </select>
          </FormField>
          <FormField label="Cinema & Hall" required>
            <select className={inputCls} value={form.hallId} onChange={(e) => setForm({ ...form, hallId: e.target.value })}>
              {halls.map((h) => <option key={h.id} value={h.id}>{h.cinemaName} — {h.name} ({h.type})</option>)}
            </select>
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Show Date" required>
              <input type="date" className={inputCls} value={form.showDate} onChange={(e) => setForm({ ...form, showDate: e.target.value })} />
            </FormField>
            <FormField label="Start Time" required>
              <input type="time" className={inputCls} value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
            </FormField>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-zinc-300 px-4 py-2 text-sm">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-xl bg-[#E50914] px-4 py-2 text-sm font-semibold text-white">
              {saving ? 'Saving...' : 'Save Showtime'}
            </button>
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
