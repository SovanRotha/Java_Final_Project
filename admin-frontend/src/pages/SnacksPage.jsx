import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { snacksApi } from '../api/adminApi';
import { getErrorMessage } from '../api/client';
import Badge from '../components/Badge';
import ConfirmDialog from '../components/ConfirmDialog';
import DataTable from '../components/DataTable';
import FormField, { inputCls } from '../components/FormField';
import Modal from '../components/Modal';
import Spinner from '../components/Spinner';
import { useToast } from '../context/ToastContext';

const EMPTY = { name: '', category: 'SNACK', size: 'Medium', price: '4.00', active: true };

export default function SnacksPage() {
  const toast = useToast();
  const [snacks, setSnacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = () => {
    setLoading(true);
    snacksApi.list()
      .then(setSnacks)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.size.trim() || Number(form.price) <= 0) {
      return toast.error('Name, size, and positive price are required');
    }
    setSaving(true);
    const payload = { ...form, name: form.name.trim(), size: form.size.trim(), price: Number(form.price) };
    try {
      if (editing) {
        await snacksApi.update(editing.id, payload);
        toast.success('Snack updated');
      } else {
        await snacksApi.create(payload);
        toast.success('Snack created');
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
      await snacksApi.remove(deleteTarget.id);
      toast.success('Snack deleted');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const columns = [
    { header: 'Item', render: (s) => <span className="font-semibold text-zinc-900">{s.name}</span> },
    { header: 'Category', key: 'category' },
    { header: 'Size', key: 'size' },
    { header: 'Price', render: (s) => `$${Number(s.price).toFixed(2)}` },
    { header: 'Status', render: (s) => <Badge value={s.active ? 'ACTIVE' : 'ARCHIVED'} /> },
    {
      header: 'Actions',
      render: (s) => (
        <div className="flex gap-2">
          <button
            onClick={() => {
              setEditing(s);
              setForm({ name: s.name, category: s.category, size: s.size, price: String(s.price), active: s.active });
              setModalOpen(true);
            }}
            className="rounded-lg border border-zinc-200 p-1.5 text-zinc-600 hover:bg-zinc-100"
          >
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
          <h2 className="text-2xl font-bold text-zinc-900">Snacks & Drinks</h2>
          <p className="text-sm text-zinc-500">Manage concession items and pricing</p>
        </div>
        <button
          onClick={() => { setEditing(null); setForm(EMPTY); setModalOpen(true); }}
          className="flex items-center gap-2 rounded-xl bg-[#E50914] px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
        >
          <Plus className="h-4 w-4" /> Add Item
        </button>
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <DataTable
          columns={columns}
          data={snacks}
          searchKeys={['name', 'size']}
          filterConfig={{
            key: 'category',
            allLabel: 'All Categories',
            options: [
              { value: 'SNACK', label: 'Snacks' },
              { value: 'DRINK', label: 'Drinks' },
            ],
          }}
        />
      )}

      <Modal open={modalOpen} title={editing ? 'Edit Item' : 'Add Snack / Drink'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          <FormField label="Name" required>
            <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </FormField>
          <div className="grid grid-cols-3 gap-4">
            <FormField label="Category" required>
              <select className={inputCls} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="SNACK">SNACK</option>
                <option value="DRINK">DRINK</option>
              </select>
            </FormField>
            <FormField label="Size" required>
              <input className={inputCls} value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })} />
            </FormField>
            <FormField label="Price ($)" required>
              <input type="number" step="0.01" min="0.01" className={inputCls} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            </FormField>
          </div>
          <label className="flex items-center gap-2 text-sm text-zinc-700">
            <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
            Active for customer ordering
          </label>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-zinc-300 px-4 py-2 text-sm">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-xl bg-[#E50914] px-4 py-2 text-sm font-semibold text-white">
              {saving ? 'Saving...' : 'Save Item'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Snack Item"
        message={`Delete "${deleteTarget?.name}"? Items referenced by bookings cannot be deleted (mark inactive instead).`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
