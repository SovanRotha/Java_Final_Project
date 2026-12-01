import { useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { hallsApi, moviesApi, showtimesApi } from '../api/adminApi';
import { getErrorMessage, getFieldErrors } from '../api/client';
import Badge from '../components/Badge';
import ConfirmDialog from '../components/ConfirmDialog';
import FormField, { fieldInputCls } from '../components/FormField';
import Modal from '../components/Modal';
import SelectDropdown from '../components/SelectDropdown';
import Spinner from '../components/Spinner';
import { useToast } from '../context/ToastContext';

export default function ShowtimesPage() {
  const toast = useToast();
  const [showtimes, setShowtimes] = useState([]);
  const [movies, setMovies] = useState([]);
  const [halls, setHalls] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ movieId: '', hallId: '', showDate: '', startTime: '14:00' });
  const [errors, setErrors] = useState({});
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

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return showtimes;
    return showtimes.filter(
      (s) =>
        s.movieTitle.toLowerCase().includes(q) ||
        s.cinemaName.toLowerCase().includes(q) ||
        s.showDate.includes(q)
    );
  }, [showtimes, search]);

  const minDate = new Date().toISOString().slice(0, 10);

  const openCreate = () => {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    setEditing(null);
    setErrors({});
    setForm({ movieId: movies[0]?.id || '', hallId: halls[0]?.id || '', showDate: tomorrow, startTime: '14:00' });
    setModalOpen(true);
  };

  const openEdit = (s) => {
    setEditing(s);
    setErrors({});
    setForm({
      movieId: s.movieId,
      hallId: s.hallId,
      showDate: s.showDate,
      startTime: String(s.startTime).slice(0, 5),
    });
    setModalOpen(true);
  };

  const validate = () => {
    const errs = {};
    if (!form.movieId) errs.movieId = 'Please select a movie.';
    if (!form.hallId) errs.hallId = 'Please select a cinema hall.';
    if (!form.showDate) errs.showDate = 'Show date is required.';
    if (!form.startTime) errs.startTime = 'Start time is required.';

    if (form.showDate && form.startTime) {
      const normalizedTime = form.startTime.length === 5 ? `${form.startTime}:00` : form.startTime;
      const dt = new Date(`${form.showDate}T${normalizedTime}`);
      if (dt <= new Date()) {
        errs.showDate = 'Showtime must be scheduled in the future.';
      } else {
        const duplicate = showtimes.some(
          (st) =>
            st.id !== editing?.id &&
            st.hallId === Number(form.hallId) &&
            st.showDate === form.showDate &&
            String(st.startTime).slice(0, 5) === form.startTime.slice(0, 5)
        );
        if (duplicate) {
          errs.startTime = 'This hall already has a showtime at that date and time.';
        }
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!validate()) return;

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
      setErrors(getFieldErrors(err));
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
      setDeleteTarget(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.07] pb-5">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">Showtimes</h2>
          <p className="mt-0.5 text-sm text-zinc-400">
            Assign movies and halls to future dates and times ({showtimes.length} scheduled)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-zinc-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter movie or branch..."
              className="w-56 rounded-xl border border-white/[0.1] bg-[#202027] py-2 pl-9 pr-3 text-sm text-white outline-none focus:border-[#E50914]"
            />
          </div>
          <button
            onClick={openCreate}
            disabled={movies.length === 0 || halls.length === 0}
            className="flex items-center gap-2 rounded-xl bg-[#E50914] px-4 py-2 text-sm font-bold text-white shadow-md shadow-[#E50914]/25 hover:bg-red-600 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" /> Add Showtime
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
                <th className="px-5 py-3.5">Movie</th>
                <th className="px-5 py-3.5">Cinema & Hall</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5">Time</th>
                <th className="px-5 py-3.5">Price</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-zinc-400">
                    No showtimes match your search.
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id} className="transition-colors hover:bg-white/[0.03]">
                    <td className="px-5 py-3.5 font-bold text-white">{s.movieTitle}</td>
                    <td className="px-5 py-3.5 text-zinc-300">
                      <span className="inline-flex items-center gap-2">
                        {s.cinemaName} · {s.hallName} <Badge value={s.hallType} />
                      </span>
                    </td>
                    <td className="font-mono-num px-5 py-3.5 text-zinc-300">{s.showDate}</td>
                    <td className="font-mono-num px-5 py-3.5 text-zinc-300">{String(s.startTime).slice(0, 5)}</td>
                    <td className="font-mono-num px-5 py-3.5 font-bold text-[#E50914]">${Number(s.ticketPrice).toFixed(2)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => openEdit(s)} className="rounded-lg border border-white/[0.1] p-1.5 text-zinc-300 hover:border-white/30 hover:text-white">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button onClick={() => setDeleteTarget(s)} className="rounded-lg border border-red-500/30 p-1.5 text-red-400 hover:bg-red-950/60">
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

      <Modal open={modalOpen} title={editing ? 'Edit Showtime' : 'Add Showtime'} onClose={() => setModalOpen(false)}>
        <form noValidate onSubmit={handleSave} className="space-y-4">
          <FormField label="Movie" required error={errors.movieId}>
            <SelectDropdown
              ariaLabel="Movie"
              value={form.movieId}
              error={Boolean(errors.movieId)}
              placeholder="Select movie..."
              onChange={(val) => {
                setForm({ ...form, movieId: val });
                if (errors.movieId) setErrors({ ...errors, movieId: '' });
              }}
              options={movies.map((m) => ({ value: String(m.id), label: m.title }))}
            />
          </FormField>

          <FormField label="Cinema & Hall" required error={errors.hallId}>
            <SelectDropdown
              ariaLabel="Cinema and Hall"
              value={form.hallId}
              error={Boolean(errors.hallId)}
              placeholder="Select cinema & hall..."
              onChange={(val) => {
                setForm({ ...form, hallId: val });
                if (errors.hallId) setErrors({ ...errors, hallId: '' });
              }}
              options={halls.map((h) => ({
                value: String(h.id),
                label: `${h.cinemaName} — ${h.name} (${h.type})`,
              }))}
            />
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Date" required error={errors.showDate}>
              <input
                type="date"
                min={minDate}
                className={fieldInputCls(errors.showDate)}
                value={form.showDate}
                onChange={(e) => {
                  setForm({ ...form, showDate: e.target.value });
                  if (errors.showDate) setErrors({ ...errors, showDate: '' });
                }}
              />
            </FormField>
            <FormField label="Start Time" required error={errors.startTime}>
              <input
                type="time"
                className={fieldInputCls(errors.startTime)}
                value={form.startTime}
                onChange={(e) => {
                  setForm({ ...form, startTime: e.target.value });
                  if (errors.startTime) setErrors({ ...errors, startTime: '' });
                }}
              />
            </FormField>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-white/[0.12] px-4 py-2 text-sm">Cancel</button>
            <button type="submit" className="rounded-xl bg-[#E50914] px-4 py-2 text-sm font-bold text-white">Save Showtime</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Showtime?"
        message={`Delete "${deleteTarget?.movieTitle}" on ${deleteTarget?.showDate} at ${String(deleteTarget?.startTime || '').slice(0, 5)}?`}
        confirmLabel="Delete Showtime"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
