import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { cinemasApi } from '../api/adminApi';
import { getErrorMessage } from '../api/client';
import ConfirmDialog from '../components/ConfirmDialog';
import DataTable from '../components/DataTable';
import FormField, { inputCls } from '../components/FormField';
import Modal from '../components/Modal';
import Spinner from '../components/Spinner';
import { useToast } from '../context/ToastContext';

export default function CinemasPage() {
  const toast = useToast();
  const [cinemas, setCinemas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', address: '' });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = () => {
    setLoading(true);
    cinemasApi.list()
      .then(setCinemas)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.address.trim()) return toast.error('Name and address are required');
    setSaving(true);
    try {
      if (editing) {
        await cinemasApi.update(editing.id, form);
        toast.success('Cinema updated');
      } else {
        await cinemasApi.create(form);
        toast.success('Cinema created');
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
      await cinemasApi.remove(deleteTarget.id);
      toast.success('Cinema deleted');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const columns = [
    { header: 'ID', key: 'id' },
    { header: 'Branch Name', render: (c) => <span className="font-semibold text-zinc-900">{c.name}</span> },
    { header: 'Address', key: 'address' },
    {
      header: 'Actions',
      render: (c) => (
        <div className="flex gap-2">
          <button
            onClick={() => { setEditing(c); setForm({ name: c.name, address: c.address }); setModalOpen(true); }}
            className="rounded-lg border border-zinc-200 p-1.5 text-zinc-600 hover:bg-zinc-100"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button onClick={() => setDeleteTarget(c)} className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50">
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
          <h2 className="text-2xl font-bold text-zinc-900">Cinema Branches</h2>
          <p className="text-sm text-zinc-500">Manage cinema locations and addresses</p>
        </div>
        <button
          onClick={() => { setEditing(null); setForm({ name: '', address: '' }); setModalOpen(true); }}
          className="flex items-center gap-2 rounded-xl bg-[#E50914] px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
        >
          <Plus className="h-4 w-4" /> Add Cinema
        </button>
      </div>

      {loading ? <Spinner /> : <DataTable columns={columns} data={cinemas} searchKeys={['name', 'address']} searchPlaceholder="Search branches..." />}

      <Modal open={modalOpen} title={editing ? 'Edit Cinema' : 'Add Cinema'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          <FormField label="Cinema Name" required>
            <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </FormField>
          <FormField label="Address" required>
            <input className={inputCls} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </FormField>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-zinc-300 px-4 py-2 text-sm">Cancel</button>
            <button type="submit" disabled={saving} className="rounded-xl bg-[#E50914] px-4 py-2 text-sm font-semibold text-white">
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Cinema"
        message={`Delete cinema "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
