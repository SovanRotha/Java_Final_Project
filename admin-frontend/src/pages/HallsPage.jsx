import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { cinemasApi, hallsApi } from '../api/adminApi';
import { getErrorMessage } from '../api/client';
import Badge from '../components/Badge';
import ConfirmDialog from '../components/ConfirmDialog';
import DataTable from '../components/DataTable';
import FormField, { inputCls } from '../components/FormField';
import Modal from '../components/Modal';
import Spinner from '../components/Spinner';
import { useToast } from '../context/ToastContext';

const HALL_TYPES = ['2D', '3D', 'IMAX', 'SCREENX', 'VIP'];

export default function HallsPage() {
  const toast = useToast();
  const [halls, setHalls] = useState([]);
  const [cinemas, setCinemas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ cinemaId: '', name: '', type: '2D', ticketPrice: '5.00', isVip: false });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = () => {
    setLoading(true);
    Promise.all([hallsApi.list(), cinemasApi.list()])
      .then(([h, c]) => {
        setHalls(h);
        setCinemas(c);
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({ cinemaId: cinemas[0]?.id || '', name: '', type: '2D', ticketPrice: '5.00', isVip: false });
    setModalOpen(true);
  };

  const openEdit = (h) => {
    setEditing(h);
    setForm({
      cinemaId: h.cinemaId,
      name: h.name,
      type: h.type,
      ticketPrice: String(h.ticketPrice),
      isVip: Boolean(h.isVip),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.cinemaId || !form.name.trim() || Number(form.ticketPrice) <= 0) {
      return toast.error('Cinema, hall name, and positive price are required');
    }
    setSaving(true);
    const payload = {
      cinemaId: Number(form.cinemaId),
      name: form.name.trim(),
      type: form.type,
      ticketPrice: Number(form.ticketPrice),
      isVip: Boolean(form.isVip || form.type === 'VIP'),
    };
    try {
      if (editing) {
        await hallsApi.update(editing.id, payload);
        toast.success('Hall updated');
      } else {
        await hallsApi.create(payload);
        toast.success('Hall created');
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
      await hallsApi.remove(deleteTarget.id);
      toast.success('Hall deleted');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const columns = [
    { header: 'Cinema', render: (h) => <span className="font-medium text-zinc-900">{h.cinemaName}</span> },
    { header: 'Hall Name', key: 'name' },
    { header: 'Type', render: (h) => <Badge value={h.type} /> },
    { header: 'Ticket Price', render: (h) => `$${Number(h.ticketPrice).toFixed(2)}` },
    { header: 'VIP', render: (h) => (h.isVip ? 'Yes' : 'No') },
    {
      header: 'Actions',
      render: (h) => (
        <div className="flex gap-2">
          <button onClick={() => openEdit(h)} className="rounded-lg border border-zinc-200 p-1.5 text-zinc-600 hover:bg-zinc-100">
            <Pencil className="h-4 w-4" />
          </button>
          <button onClick={() => setDeleteTarget(h)} className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50">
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
          <h2 className="text-2xl font-bold text-zinc-900">Hall Management</h2>
          <p className="text-sm text-zinc-500">Configure hall types (2D, 3D, IMAX, SCREENX, VIP) and ticket prices</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 rounded-xl bg-[#E50914] px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700">
          <Plus className="h-4 w-4" /> Add Hall
        </button>
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <DataTable
          columns={columns}
          data={halls}
          searchKeys={['cinemaName', 'name', 'type']}
          filterConfig={{
            key: 'type',
            allLabel: 'All Hall Types',
            options: HALL_TYPES.map((t) => ({ value: t, label: t })),
          }}
        />
      )}

      <Modal open={modalOpen} title={editing ? 'Edit Hall' : 'Add Hall'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          <FormField label="Cinema" required>
            <select className={inputCls} value={form.cinemaId} onChange={(e) => setForm({ ...form, cinemaId: e.target.value })}>
              {cinemas.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </FormField>
          <FormField label="Hall Name" required>
            <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Hall 1" />
          </FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Hall Type" required>
              <select
                className={inputCls}
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value, isVip: e.target.value === 'VIP' })}
              >
                {HALL_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </FormField>
            <FormField label="Ticket Price ($)" required>
              <input type="number" step="0.01" min="0.01" className={inputCls} value={form.ticketPrice} onChange={(e) => setForm({ ...form, ticketPrice: e.target.value })} />
            </FormField>
          </div>
          <label className="flex items-center gap-2 text-sm text-zinc-700">
            <input type="checkbox" checked={form.isVip} onChange={(e) => setForm({ ...form, isVip: e.target.checked })} />
            VIP seating hall
          </label>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-zinc-300 px-4 py-2 text-sm">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-xl bg-[#E50914] px-4 py-2 text-sm font-semibold text-white">
              {saving ? 'Saving...' : 'Save Hall'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Hall"
        message={`Delete "${deleteTarget?.name}" (${deleteTarget?.cinemaName})?`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
