import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { moviesApi } from '../api/adminApi';
import { getErrorMessage } from '../api/client';
import Badge from '../components/Badge';
import ConfirmDialog from '../components/ConfirmDialog';
import FormField, { inputCls } from '../components/FormField';
import Modal from '../components/Modal';
import Spinner from '../components/Spinner';
import { useToast } from '../context/ToastContext';

const EMPTY = {
  title: '',
  genre: 'Action',
  description: '',
  durationMin: 120,
  posterUrl: '',
  status: 'NOW_SHOWING',
  releaseDate: '',
};

export default function MoviesPage() {
  const toast = useToast();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = () => {
    setLoading(true);
    moviesApi.list()
      .then(setMovies)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openEdit = (m) => {
    setEditing(m);
    setForm({
      title: m.title || '',
      genre: m.genre || 'Action',
      description: m.description || '',
      durationMin: m.durationMin || 120,
      posterUrl: m.posterUrl || '',
      status: m.status || 'NOW_SHOWING',
      releaseDate: m.releaseDate || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.genre.trim() || Number(form.durationMin) <= 0) {
      return toast.error('Title, genre, and positive duration are required');
    }
    const payload = { ...form, durationMin: Number(form.durationMin), releaseDate: form.releaseDate || null };
    try {
      if (editing) {
        await moviesApi.update(editing.id, payload);
        toast.success('Movie updated');
      } else {
        await moviesApi.create(payload);
        toast.success('Movie added');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    try {
      await moviesApi.remove(deleteTarget.id);
      toast.success('Movie deleted');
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
          <h2 className="text-2xl font-bold">Movie Management</h2>
          <p className="text-sm text-zinc-400">Add, edit, or delete movies</p>
        </div>
        <button
          onClick={() => { setEditing(null); setForm(EMPTY); setModalOpen(true); }}
          className="flex items-center gap-2 rounded-xl bg-[#E50914] px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
        >
          <Plus className="h-4 w-4" /> Add Movie
        </button>
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-[#202027]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-800 text-xs uppercase text-zinc-400">
              <tr>
                <th className="px-5 py-3.5">Title</th>
                <th className="px-5 py-3.5">Genre</th>
                <th className="px-5 py-3.5">Duration</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {movies.map((m) => (
                <tr key={m.id} className="hover:bg-zinc-800/40">
                  <td className="px-5 py-3.5 font-semibold text-white">{m.title}</td>
                  <td className="px-5 py-3.5 text-zinc-300">{m.genre}</td>
                  <td className="px-5 py-3.5 text-zinc-300">{m.durationMin} min</td>
                  <td className="px-5 py-3.5"><Badge value={m.status} /></td>
                  <td className="px-5 py-3.5">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(m)} className="rounded-lg border border-zinc-700 p-1.5 text-zinc-300 hover:border-white">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button onClick={() => setDeleteTarget(m)} className="rounded-lg border border-red-800 p-1.5 text-red-400 hover:bg-red-950">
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

      <Modal open={modalOpen} title={editing ? 'Edit Movie' : 'Add Movie'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          <FormField label="Title" required>
            <input className={inputCls} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Genre" required>
              <input className={inputCls} value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })} />
            </FormField>
            <FormField label="Duration (min)" required>
              <input type="number" min="1" className={inputCls} value={form.durationMin} onChange={(e) => setForm({ ...form, durationMin: e.target.value })} />
            </FormField>
          </div>
          <FormField label="Description">
            <textarea rows={3} className={inputCls} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Status">
              <select className={inputCls} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="NOW_SHOWING">NOW_SHOWING</option>
                <option value="UPCOMING">UPCOMING</option>
              </select>
            </FormField>
            <FormField label="Release Date">
              <input type="date" className={inputCls} value={form.releaseDate} onChange={(e) => setForm({ ...form, releaseDate: e.target.value })} />
            </FormField>
          </div>
          <FormField label="Poster URL">
            <input className={inputCls} value={form.posterUrl} onChange={(e) => setForm({ ...form, posterUrl: e.target.value })} placeholder="https://..." />
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-zinc-700 px-4 py-2 text-sm">Cancel</button>
            <button type="submit" className="rounded-xl bg-[#E50914] px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">Save Movie</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Movie"
        message={`Delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
