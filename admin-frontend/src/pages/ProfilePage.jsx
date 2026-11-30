import { useState } from 'react';
import { authApi } from '../api/adminApi';
import { getErrorMessage } from '../api/client';
import Badge from '../components/Badge';
import FormField, { inputCls } from '../components/FormField';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      return toast.error('Name and email are required');
    }
    if (form.newPassword && form.newPassword.length < 6) {
      return toast.error('New password must be at least 6 characters');
    }
    setSaving(true);
    try {
      const updated = await authApi.updateMe({
        name: form.name.trim(),
        email: form.email.trim(),
        currentPassword: form.currentPassword || null,
        newPassword: form.newPassword || null,
      });
      updateUser(updated);
      setForm((f) => ({ ...f, currentPassword: '', newPassword: '' }));
      toast.success('Profile updated');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-zinc-900">Admin Profile</h2>
        <p className="text-sm text-zinc-500">Update your account details or password</p>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs space-y-5">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
          <div>
            <p className="font-semibold text-zinc-900">{user?.name}</p>
            <p className="text-xs text-zinc-500">{user?.email}</p>
          </div>
          <div className="flex gap-2">
            <Badge value={user?.role} />
            <Badge value={user?.status} />
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Full Name" required>
            <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </FormField>
          <FormField label="Email" required>
            <input type="email" className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </FormField>
          <div className="border-t border-zinc-100 pt-4 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">Change Password (Optional)</p>
            <FormField label="Current Password">
              <input type="password" className={inputCls} value={form.currentPassword} onChange={(e) => setForm({ ...form, currentPassword: e.target.value })} />
            </FormField>
            <FormField label="New Password">
              <input type="password" className={inputCls} value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} placeholder="Minimum 6 characters" />
            </FormField>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#E50914] px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
          >
            {saving ? 'Updating...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  );
}
