import { useEffect, useState } from 'react';
import { MapPin, Plus, Trash2 } from 'lucide-react';
import { cinemasApi, hallsApi } from '../api/adminApi';
import { getErrorMessage, getFieldErrors } from '../api/client';
import Badge from '../components/Badge';
import ConfirmDialog from '../components/ConfirmDialog';
import FormField, { fieldInputCls } from '../components/FormField';
import Modal from '../components/Modal';
import SelectDropdown from '../components/SelectDropdown';
import Spinner from '../components/Spinner';
import { useToast } from '../context/ToastContext';

const DEFAULT_PRICES = { '2D': '5.00', '3D': '7.00', VIP: '12.00' };

export default function CinemasPage() {
  const toast = useToast();
  const [cinemas, setCinemas] = useState([]);
  const [halls, setHalls] = useState([]);
  const [loading, setLoading] = useState(true);

  const [cinemaModal, setCinemaModal] = useState(false);
  const [hallModal, setHallModal] = useState(false);
  const [cinemaForm, setCinemaForm] = useState({ name: '', address: '' });
  const [cinemaErrors, setCinemaErrors] = useState({});
  const [hallForm, setHallForm] = useState({ cinemaId: '', name: 'Hall 1', type: '2D', ticketPrice: '5.00' });
  const [hallErrors, setHallErrors] = useState({});

  const [deleteCinemaTarget, setDeleteCinemaTarget] = useState(null);
  const [deleteHallTarget, setDeleteHallTarget] = useState(null);

  const load = () => {
    setLoading(true);
    Promise.all([cinemasApi.list(), hallsApi.list()])
      .then(([c, h]) => {
        setCinemas(c);
        setHalls(h);
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const validateCinema = () => {
    const errs = {};
    const name = cinemaForm.name.trim();
    const addr = cinemaForm.address.trim();

    if (!name) errs.name = 'Cinema branch name is required.';
    else if (name.length < 2 || name.length > 100) errs.name = 'Name must be 2–100 characters.';
    else if (cinemas.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      errs.name = 'A cinema branch with this name already exists.';
    }

    if (!addr) errs.address = 'Branch address is required.';
    else if (addr.length < 5 || addr.length > 255) errs.address = 'Address must be 5–255 characters.';

    setCinemaErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleAddCinema = async (e) => {
    e.preventDefault();
    if (!validateCinema()) return;
    try {
      await cinemasApi.create({ name: cinemaForm.name.trim(), address: cinemaForm.address.trim() });
      toast.success('Cinema branch added');
      setCinemaModal(false);
      setCinemaForm({ name: '', address: '' });
      load();
    } catch (err) {
      setCinemaErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    }
  };

  const validateHall = () => {
    const errs = {};
    const cid = Number(hallForm.cinemaId);
    const name = hallForm.name.trim();
    const price = Number(hallForm.ticketPrice);

    if (!cid) errs.cinemaId = 'Please select a cinema branch.';
    if (!name) errs.name = 'Hall name is required.';
    else if (name.length < 2 || name.length > 50) errs.name = 'Hall name must be 2–50 characters.';
    else if (halls.some((h) => h.cinemaId === cid && h.name.toLowerCase() === name.toLowerCase())) {
      errs.name = 'This hall name already exists in the selected cinema.';
    }

    if (Number.isNaN(price) || price < 0.5 || price > 500) {
      errs.ticketPrice = 'Ticket price must be between $0.50 and $500.00.';
    }

    setHallErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleAddHall = async (e) => {
    e.preventDefault();
    if (!validateHall()) return;
    try {
      await hallsApi.create({
        cinemaId: Number(hallForm.cinemaId),
        name: hallForm.name.trim(),
        type: hallForm.type,
        ticketPrice: Number(hallForm.ticketPrice),
      });
      toast.success('Hall added with seats generated automatically');
      setHallModal(false);
      load();
    } catch (err) {
      setHallErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    }
  };

  const confirmDeleteHall = async () => {
    try {
      await hallsApi.remove(deleteHallTarget.id);
      toast.success('Hall deleted');
      setDeleteHallTarget(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
      setDeleteHallTarget(null);
    }
  };

  const confirmDeleteCinema = async () => {
    try {
      await cinemasApi.remove(deleteCinemaTarget.id);
      toast.success('Cinema deleted');
      setDeleteCinemaTarget(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
      setDeleteCinemaTarget(null);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.07] pb-5">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">Cinemas & Halls</h2>
          <p className="mt-0.5 text-sm text-zinc-400">
            {cinemas.length} branches · {halls.length} halls (seats generate automatically)
          </p>
        </div>
        <div className="flex gap-2.5">
          <button
            onClick={() => { setCinemaForm({ name: '', address: '' }); setCinemaErrors({}); setCinemaModal(true); }}
            className="flex items-center gap-2 rounded-xl border border-white/[0.12] px-4 py-2 text-sm font-semibold hover:border-white/30"
          >
            <Plus className="h-4 w-4" /> Add Cinema
          </button>
          <button
            onClick={() => {
              const firstId = cinemas[0]?.id || '';
              const nextNum = halls.filter((h) => h.cinemaId === firstId).length + 1;
              setHallForm({ cinemaId: firstId, name: `Hall ${nextNum}`, type: '2D', ticketPrice: '5.00' });
              setHallErrors({});
              setHallModal(true);
            }}
            disabled={cinemas.length === 0}
            className="flex items-center gap-2 rounded-xl bg-[#E50914] px-4 py-2 text-sm font-bold text-white shadow-md shadow-[#E50914]/25 hover:bg-red-600 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" /> Add Hall
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {cinemas.map((cinema) => {
          const cinemaHalls = halls.filter((h) => h.cinemaId === cinema.id);
          return (
            <div key={cinema.id} className="rounded-2xl border border-white/[0.08] bg-[#202027]/90 p-6 space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl bg-[#E50914]/15 text-[#E50914]">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-white">{cinema.name}</h3>
                    <p className="text-xs text-zinc-400">{cinema.address}</p>
                  </div>
                </div>
                <button
                  onClick={() => setDeleteCinemaTarget(cinema)}
                  className="rounded-lg border border-red-500/30 p-1.5 text-red-400 hover:bg-red-950/60"
                  title="Delete cinema"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              {cinemaHalls.length === 0 ? (
                <p className="text-xs text-zinc-500 pl-12">No halls added yet.</p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-3 pt-1">
                  {cinemaHalls.map((h) => (
                    <div key={h.id} className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-[#101014]/80 px-4 py-3">
                      <div>
                        <p className="text-sm font-bold text-white">{h.name}</p>
                        <div className="mt-1 flex items-center gap-2 text-xs">
                          <Badge value={h.type} />
                          <span className="font-mono-num font-bold text-[#E50914]">
                            ${Number(h.ticketPrice).toFixed(2)}
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => setDeleteHallTarget(h)}
                        className="text-zinc-500 transition-colors hover:text-red-400"
                        title="Delete hall"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <Modal open={cinemaModal} title="Add Cinema Branch" onClose={() => setCinemaModal(false)}>
        <form noValidate onSubmit={handleAddCinema} className="space-y-4">
          <FormField label="Cinema Name" required error={cinemaErrors.name}>
            <input
              className={fieldInputCls(cinemaErrors.name)}
              value={cinemaForm.name}
              onChange={(e) => {
                setCinemaForm({ ...cinemaForm, name: e.target.value });
                if (cinemaErrors.name) setCinemaErrors({ ...cinemaErrors, name: '' });
              }}
              placeholder="Aeon Mall 3"
            />
          </FormField>
          <FormField label="Address" required hint="Min 5 characters" error={cinemaErrors.address}>
            <input
              className={fieldInputCls(cinemaErrors.address)}
              value={cinemaForm.address}
              onChange={(e) => {
                setCinemaForm({ ...cinemaForm, address: e.target.value });
                if (cinemaErrors.address) setCinemaErrors({ ...cinemaErrors, address: '' });
              }}
              placeholder="Mean Chey, Phnom Penh"
            />
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setCinemaModal(false)} className="rounded-xl border border-white/[0.12] px-4 py-2 text-sm">Cancel</button>
            <button type="submit" className="rounded-xl bg-[#E50914] px-4 py-2 text-sm font-bold text-white">Save Cinema</button>
          </div>
        </form>
      </Modal>

      <Modal open={hallModal} title="Add Cinema Hall" onClose={() => setHallModal(false)}>
        <form noValidate onSubmit={handleAddHall} className="space-y-4">
          <FormField label="Cinema Branch" required error={hallErrors.cinemaId}>
            <SelectDropdown
              ariaLabel="Cinema Branch"
              value={hallForm.cinemaId}
              error={Boolean(hallErrors.cinemaId)}
              placeholder="Select cinema branch..."
              onChange={(val) => {
                setHallForm({ ...hallForm, cinemaId: val });
                if (hallErrors.cinemaId) setHallErrors({ ...hallErrors, cinemaId: '' });
              }}
              options={cinemas.map((c) => ({ value: String(c.id), label: c.name }))}
            />
          </FormField>
          <FormField label="Hall Name" required error={hallErrors.name}>
            <input
              className={fieldInputCls(hallErrors.name)}
              value={hallForm.name}
              onChange={(e) => {
                setHallForm({ ...hallForm, name: e.target.value });
                if (hallErrors.name) setHallErrors({ ...hallErrors, name: '' });
              }}
              placeholder="Hall 4"
            />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Hall Type" required>
              <SelectDropdown
                ariaLabel="Hall Type"
                value={hallForm.type}
                onChange={(val) => setHallForm({ ...hallForm, type: val, ticketPrice: DEFAULT_PRICES[val] })}
                options={[
                  { value: '2D', label: '2D (24 seats)' },
                  { value: '3D', label: '3D (24 seats)' },
                  { value: 'VIP', label: 'VIP (8 seats)' },
                ]}
              />
            </FormField>
            <FormField label="Ticket Price ($)" required error={hallErrors.ticketPrice}>
              <input
                type="number"
                step="0.50"
                min="0.50"
                max="500"
                className={fieldInputCls(hallErrors.ticketPrice)}
                value={hallForm.ticketPrice}
                onChange={(e) => {
                  setHallForm({ ...hallForm, ticketPrice: e.target.value });
                  if (hallErrors.ticketPrice) setHallErrors({ ...hallErrors, ticketPrice: '' });
                }}
              />
            </FormField>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setHallModal(false)} className="rounded-xl border border-white/[0.12] px-4 py-2 text-sm">Cancel</button>
            <button type="submit" className="rounded-xl bg-[#E50914] px-4 py-2 text-sm font-bold text-white">Save Hall</button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteCinemaTarget)}
        title="Delete Cinema Branch?"
        message={`Delete "${deleteCinemaTarget?.name}"? Remove all halls in this branch first before deleting.`}
        confirmLabel="Delete Cinema"
        onConfirm={confirmDeleteCinema}
        onCancel={() => setDeleteCinemaTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteHallTarget)}
        title="Delete Hall?"
        message={`Delete "${deleteHallTarget?.name}" (${deleteHallTarget?.cinemaName}) and its generated seats? Halls with showtimes cannot be deleted.`}
        confirmLabel="Delete Hall"
        onConfirm={confirmDeleteHall}
        onCancel={() => setDeleteHallTarget(null)}
      />
    </div>
  );
}
