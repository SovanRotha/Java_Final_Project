import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { cinemasApi, hallsApi } from '../api/adminApi';
import { getErrorMessage } from '../api/client';
import Badge from '../components/Badge';
import FormField, { inputCls } from '../components/FormField';
import Modal from '../components/Modal';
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
  const [hallForm, setHallForm] = useState({ cinemaId: '', name: 'Hall 1', type: '2D', ticketPrice: '5.00' });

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

  const handleAddCinema = async (e) => {
    e.preventDefault();
    if (!cinemaForm.name.trim() || !cinemaForm.address.trim()) return toast.error('Name and address are required');
    try {
      await cinemasApi.create(cinemaForm);
      toast.success('Cinema branch added');
      setCinemaModal(false);
      setCinemaForm({ name: '', address: '' });
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleAddHall = async (e) => {
    e.preventDefault();
    if (!hallForm.cinemaId || !hallForm.name.trim() || Number(hallForm.ticketPrice) <= 0) {
      return toast.error('Cinema, hall name, and positive price are required');
    }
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
      toast.error(getErrorMessage(err));
    }
  };

  const handleDeleteHall = async (id) => {
    try {
      await hallsApi.remove(id);
      toast.success('Hall deleted');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDeleteCinema = async (id) => {
    try {
      await cinemasApi.remove(id);
      toast.success('Cinema deleted');
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Cinemas & Halls</h2>
          <p className="text-sm text-zinc-400">Add cinema branches and 2D, 3D, or VIP halls (seats generate automatically)</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setCinemaModal(true)}
            className="flex items-center gap-2 rounded-xl border border-zinc-700 px-4 py-2.5 text-sm font-semibold hover:border-white"
          >
            <Plus className="h-4 w-4" /> Add Cinema
          </button>
          <button
            onClick={() => {
              setHallForm({ cinemaId: cinemas[0]?.id || '', name: '', type: '2D', ticketPrice: '5.00' });
              setHallModal(true);
            }}
            disabled={cinemas.length === 0}
            className="flex items-center gap-2 rounded-xl bg-[#E50914] px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
          >
            <Plus className="h-4 w-4" /> Add Hall
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {cinemas.map((cinema) => {
          const cinemaHalls = halls.filter((h) => h.cinemaId === cinema.id);
          return (
            <div key={cinema.id} className="rounded-2xl border border-zinc-800 bg-[#202027] p-6 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">{cinema.name}</h3>
                  <p className="text-sm text-zinc-400">{cinema.address}</p>
                </div>
                <button onClick={() => handleDeleteCinema(cinema.id)} className="rounded-lg border border-red-800 p-1.5 text-red-400 hover:bg-red-950" title="Delete cinema">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              {cinemaHalls.length === 0 ? (
                <p className="text-xs text-zinc-500">No halls added yet.</p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-3">
                  {cinemaHalls.map((h) => (
                    <div key={h.id} className="flex items-center justify-between rounded-xl border border-zinc-800 bg-[#101014] px-4 py-3">
                      <div>
                        <p className="font-semibold text-white">{h.name}</p>
                        <div className="mt-1 flex items-center gap-2 text-xs text-zinc-400">
                          <Badge value={h.type} />
                          <span className="font-bold text-[#E50914]">${Number(h.ticketPrice).toFixed(2)}</span>
                        </div>
                      </div>
                      <button onClick={() => handleDeleteHall(h.id)} className="text-zinc-500 hover:text-red-400">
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
        <form onSubmit={handleAddCinema} className="space-y-4">
          <FormField label="Cinema Name" required>
            <input className={inputCls} value={cinemaForm.name} onChange={(e) => setCinemaForm({ ...cinemaForm, name: e.target.value })} placeholder="Aeon Mall 3" />
          </FormField>
          <FormField label="Address" required>
            <input className={inputCls} value={cinemaForm.address} onChange={(e) => setCinemaForm({ ...cinemaForm, address: e.target.value })} placeholder="Mean Chey, Phnom Penh" />
          </FormField>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setCinemaModal(false)} className="rounded-xl border border-zinc-700 px-4 py-2 text-sm">Cancel</button>
            <button type="submit" className="rounded-xl bg-[#E50914] px-4 py-2 text-sm font-semibold text-white">Save Cinema</button>
          </div>
        </form>
      </Modal>

      <Modal open={hallModal} title="Add Cinema Hall" onClose={() => setHallModal(false)}>
        <form onSubmit={handleAddHall} className="space-y-4">
          <FormField label="Cinema Branch" required>
            <select className={inputCls} value={hallForm.cinemaId} onChange={(e) => setHallForm({ ...hallForm, cinemaId: e.target.value })}>
              {cinemas.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </FormField>
          <FormField label="Hall Name" required>
            <input className={inputCls} value={hallForm.name} onChange={(e) => setHallForm({ ...hallForm, name: e.target.value })} placeholder="Hall 4" />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Hall Type" required>
              <select
                className={inputCls}
                value={hallForm.type}
                onChange={(e) => setHallForm({ ...hallForm, type: e.target.value, ticketPrice: DEFAULT_PRICES[e.target.value] })}
              >
                <option value="2D">2D (24 seats)</option>
                <option value="3D">3D (24 seats)</option>
                <option value="VIP">VIP (8 seats)</option>
              </select>
            </FormField>
            <FormField label="Ticket Price ($)" required>
              <input type="number" step="0.01" min="0.01" className={inputCls} value={hallForm.ticketPrice} onChange={(e) => setHallForm({ ...hallForm, ticketPrice: e.target.value })} />
            </FormField>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setHallModal(false)} className="rounded-xl border border-zinc-700 px-4 py-2 text-sm">Cancel</button>
            <button type="submit" className="rounded-xl bg-[#E50914] px-4 py-2 text-sm font-semibold text-white">Save Hall</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
