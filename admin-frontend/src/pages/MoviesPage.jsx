import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { moviesApi } from '../api/adminApi';
import { getErrorMessage } from '../api/client';
import Badge from '../components/Badge';
import ConfirmDialog from '../components/ConfirmDialog';
import DataTable from '../components/DataTable';
import FormField, { inputCls } from '../components/FormField';
import Modal from '../components/Modal';
import Spinner from '../components/Spinner';
import { useToast } from '../context/ToastContext';

const EMPTY = {
  title: '',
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
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = () => {
    setLoading(true);
    moviesApi.list()
      .then(setMovies)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setModalOpen(true);
  };

  const openEdit = (movie) => {
    setEditing(movie);
    setForm({
      title: movie.title || '',
      description: movie.description || '',
      durationMin: movie.durationMin || 120,
      posterUrl: movie.posterUrl || '',
      status: movie.status || 'NOW_SHOWING',
      releaseDate: movie.releaseDate || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error('Title is required');
    if (Number(form.durationMin) <= 0) return toast.error('Duration must be positive');

    setSaving(true);
    const payload = {
      ...form,
      durationMin: Number(form.durationMin),
      releaseDate: form.releaseDate || null,
    };
    try {
      if (editing) {
        await moviesApi.update(editing.id, payload);
        toast.success('Movie updated');
      } else {
        await moviesApi.create(payload);
        toast.success('Movie created');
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
      await moviesApi.remove(deleteTarget.id);
      toast.success('Movie deleted');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const columns = [
    {
      header: 'Movie',
      render: (m) => (
        <div className="flex items-center gap-3">
          {m.posterUrl ? (
            <img src={m.posterUrl} alt={m.title} className="h-12 w-9 rounded-lg object-cover bg-zinc-200" />
          ) : (
            <div className="flex h-12 w-9 items-center justify-center rounded-lg bg-zinc-200 text-xs">🎬</div>
          )}
          <div>
            <p className="font-semibold text-zinc-900">{m.title}</p>
            <p className="text-xs text-zinc-500 line-clamp-1 max-w-xs">{m.description || 'No description'}</p>
          </div>
        </div>
      ),
    },
    { header: 'Duration', render: (m) => `${m.durationMin} min` },
    { header: 'Release Date', render: (m) => m.releaseDate || '—' },
    { header: 'Status', render: (m) => <Badge value={m.status} /> },
    {
      header: 'Actions',
      render: (m) => (
        <div className="flex gap-2">
          <button onClick={() => openEdit(m)} className="rounded-lg border border-zinc-200 p-1.5 text-zinc-600 hover:bg-zinc-100">
            <Pencil className="h-4 w-4" />
          </button>
          <button onClick={() => setDeleteTarget(m)} className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900">Movie Management</h2>
          <p className="text-sm text-zinc-500">Create, edit, and archive cinema movies</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 rounded-xl bg-[#E50914] px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
          <Plus className="h-4 w-4" /> Add Movie
        </button>
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <DataTable
          columns={columns}
          data={movies}
          searchPlaceholder="Search movies by title..."
          searchKeys={['title', 'description']}
          filterConfig={{
            key: 'status',
            allLabel: 'All Statuses',
            options: [
              { value: 'NOW_SHOWING', label: 'Now Showing' },
              { value: 'UPCOMING', label: 'Upcoming' },
              { value: 'ARCHIVED', label: 'Archived' },
            ],
          }}
        />
      )}

      <Modal open={modalOpen} title={editing ? 'Edit Movie' : 'Add Movie'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          <FormField label="Title" required>
            <input className={inputCls} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          </FormField>
          <FormField label="Description">
            <textarea rows={3} className={inputCls} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Duration (min)" required>
              <input type="number" min="1" className={inputCls} value={form.durationMin} onChange={(e) => setForm({ ...form, durationMin: e.target.value })} />
            </FormField>
            <FormField label="Status" required>
              <select className={inputCls} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="NOW_SHOWING">NOW_SHOWING</option>
                <option value="UPCOMING">UPCOMING</option>
                <option value="ARCHIVED">ARCHIVED</option>
              </select>
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Release Date">
              <input type="date" className={inputCls} value={form.releaseDate} onChange={(e) => setForm({ ...form, releaseDate: e.target.value })} />
            </FormField>
            <FormField label="Poster URL">
              <input className={inputCls} value={form.posterUrl} onChange={(e) => setForm({ ...form, posterUrl: e.target.value })} placeholder="https://..." />
            </FormField>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-zinc-300 px-4 py-2 text-sm font-medium">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="rounded-xl bg-[#E50914] px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60">
              {saving ? 'Saving...' : 'Save Movie'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Movie"
        message={`Delete "${deleteTarget?.title}"? Movies with scheduled showtimes cannot be deleted (archive them instead).`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
