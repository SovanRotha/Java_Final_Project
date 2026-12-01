import { useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { moviesApi } from '../api/adminApi';
import { getErrorMessage, getFieldErrors } from '../api/client';
import Badge from '../components/Badge';
import ConfirmDialog from '../components/ConfirmDialog';
import FormField, { fieldInputCls } from '../components/FormField';
import Modal from '../components/Modal';
import SelectDropdown from '../components/SelectDropdown';
import Spinner from '../components/Spinner';
import { useToast } from '../context/ToastContext';

const GENRE_PRESETS = ['Action / Sci-Fi', 'Action / Adventure', 'Animation / Family', 'Drama', 'Comedy', 'Thriller'];

const EMPTY = {
  title: '',
  genre: 'Action / Sci-Fi',
  description: '',
  durationMin: 120,
  posterUrl: '',
  status: 'NOW_SHOWING',
  releaseDate: '',
};

export default function MoviesPage() {
  const toast = useToast();
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return movies;
    return movies.filter(
      (m) => m.title.toLowerCase().includes(q) || (m.genre && m.genre.toLowerCase().includes(q))
    );
  }, [movies, search]);

  const setField = (key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (m) => {
    setEditing(m);
    setErrors({});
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

  const validate = () => {
    const errs = {};
    const title = form.title.trim();
    const genre = form.genre.trim();
    const dur = Number(form.durationMin);
    const url = form.posterUrl.trim();

    if (!title) errs.title = 'Movie title is required.';
    else if (title.length < 2 || title.length > 200) errs.title = 'Title must be 2–200 characters.';

    if (!genre) errs.genre = 'Genre is required.';
    else if (genre.length < 2 || genre.length > 100) errs.genre = 'Genre must be 2–100 characters.';

    if (!Number.isInteger(dur) || dur < 1 || dur > 500) {
      errs.durationMin = 'Duration must be a whole number between 1 and 500 minutes.';
    }

    if (url && !/^https?:\/\/.+/i.test(url)) {
      errs.posterUrl = 'Poster URL must start with http:// or https://';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    const payload = {
      title: form.title.trim(),
      genre: form.genre.trim(),
      description: form.description.trim(),
      durationMin: Number(form.durationMin),
      posterUrl: form.posterUrl.trim(),
      status: form.status,
      releaseDate: form.releaseDate || null,
    };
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
      setErrors(getFieldErrors(err));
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.07] pb-5">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">Movies</h2>
          <p className="mt-0.5 text-sm text-zinc-400">Add, edit, or remove movies ({movies.length} total)</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-zinc-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter movies..."
              className="w-52 rounded-xl border border-white/[0.1] bg-[#202027] py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-[#E50914]"
            />
          </div>
          <button
            onClick={openCreate}
            className="flex items-center gap-2 rounded-xl bg-[#E50914] px-4 py-2 text-sm font-bold text-white shadow-md shadow-[#E50914]/25 hover:bg-red-600"
          >
            <Plus className="h-4 w-4" /> Add Movie
          </button>
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-white/[0.08] bg-[#202027]/90">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/[0.07] bg-white/[0.02] text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              <tr>
                <th className="px-5 py-3.5">Title</th>
                <th className="px-5 py-3.5">Genre</th>
                <th className="px-5 py-3.5">Duration</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-zinc-400">
                    No movies match your search.
                  </td>
                </tr>
              ) : (
                filtered.map((m) => (
                  <tr key={m.id} className="transition-colors hover:bg-white/[0.03]">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3.5">
                        {m.posterUrl && !m.posterUrl.includes('placehold.co') ? (
                          <img
                            src={m.posterUrl}
                            alt={m.title}
                            className="h-14 w-10 shrink-0 rounded-lg border border-white/10 object-cover bg-zinc-900"
                          />
                        ) : (
                          <div className="flex h-14 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#101014] text-[10px] font-bold text-[#E50914]">
                            2:3
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-white">{m.title}</p>
                          {m.releaseDate && <p className="font-mono-num text-xs text-zinc-500">{m.releaseDate}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-zinc-300">{m.genre}</td>
                    <td className="font-mono-num px-5 py-3.5 text-zinc-300">{m.durationMin}m</td>
                    <td className="px-5 py-3.5"><Badge value={m.status} /></td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => openEdit(m)} className="rounded-lg border border-white/[0.1] p-1.5 text-zinc-300 hover:border-white/30 hover:text-white">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button onClick={() => setDeleteTarget(m)} className="rounded-lg border border-red-500/30 p-1.5 text-red-400 hover:bg-red-950/60">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} title={editing ? 'Edit Movie' : 'Add Movie'} onClose={() => setModalOpen(false)}>
        <form noValidate onSubmit={handleSave} className="space-y-4">
          <FormField label="Title" required error={errors.title}>
            <input className={fieldInputCls(errors.title)} value={form.title} onChange={(e) => setField('title', e.target.value)} placeholder="Inception" />
          </FormField>

          <FormField label="Genre" required error={errors.genre}>
            <input className={fieldInputCls(errors.genre)} value={form.genre} onChange={(e) => setField('genre', e.target.value)} />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {GENRE_PRESETS.map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setField('genre', g)}
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                    form.genre === g
                      ? 'border-[#E50914] bg-[#E50914]/15 text-white'
                      : 'border-white/[0.08] text-zinc-400 hover:text-white'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Duration (min)" required hint="1–500" error={errors.durationMin}>
              <input type="number" min="1" max="500" className={fieldInputCls(errors.durationMin)} value={form.durationMin} onChange={(e) => setField('durationMin', e.target.value)} />
            </FormField>
            <FormField label="Status">
              <SelectDropdown
                ariaLabel="Movie status"
                value={form.status}
                onChange={(val) => setField('status', val)}
                options={[
                  { value: 'NOW_SHOWING', label: 'Now Showing' },
                  { value: 'UPCOMING', label: 'Upcoming' },
                ]}
              />
            </FormField>
          </div>

          <FormField label="Description" hint="Optional">
            <textarea rows={3} maxLength={2000} className={fieldInputCls(false)} value={form.description} onChange={(e) => setField('description', e.target.value)} />
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Release Date" hint="Optional">
              <input type="date" className={fieldInputCls(false)} value={form.releaseDate} onChange={(e) => setField('releaseDate', e.target.value)} />
            </FormField>
            <FormField label="Poster URL" hint="Optional" error={errors.posterUrl}>
              <input className={fieldInputCls(errors.posterUrl)} value={form.posterUrl} onChange={(e) => setField('posterUrl', e.target.value)} placeholder="https://..." />
            </FormField>
          </div>

          {form.posterUrl && /^https?:\/\/.+/.test(form.posterUrl.trim()) && (
            <div className="flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#101014]/70 p-3">
              <img
                src={form.posterUrl.trim()}
                alt="Poster preview"
                className="h-20 w-14 rounded-lg border border-white/10 object-cover bg-zinc-900"
              />
              <p className="text-xs text-zinc-400">Live poster preview (2:3 theatrical aspect ratio)</p>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-white/[0.12] px-4 py-2 text-sm">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-xl bg-[#E50914] px-4 py-2 text-sm font-bold text-white hover:bg-red-600 disabled:opacity-60">
              {saving ? 'Saving...' : 'Save Movie'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Movie?"
        message={`Delete "${deleteTarget?.title}"? Movies that already have scheduled showtimes cannot be deleted.`}
        confirmLabel="Delete Movie"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
