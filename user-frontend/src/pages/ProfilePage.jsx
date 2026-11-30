import { useState } from 'react';
import { authApi } from '../api/cinemaApi';
import { getErrorMessage } from '../api/client';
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
      return toast.error('Name and email are required.');
    }
    if (form.newPassword && form.newPassword.length < 6) {
      return toast.error('New password must be at least 6 characters.');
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
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Profile</h1>
        <p className="text-sm text-zinc-400">Manage your personal details and password</p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-2xl border border-zinc-800 bg-[#202027] p-6 space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-zinc-300">Full Name</label>
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-xl border border-zinc-700 bg-[#101014] px-4 py-2.5 text-sm text-white outline-none focus:border-[#E50914]"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-zinc-300">Email</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full rounded-xl border border-zinc-700 bg-[#101014] px-4 py-2.5 text-sm text-white outline-none focus:border-[#E50914]"
          />
        </div>
        <div className="border-t border-zinc-800 pt-4 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Change Password (Optional)</p>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-zinc-300">Current Password</label>
            <input
              type="password"
              value={form.currentPassword}
              onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
              className="w-full rounded-xl border border-zinc-700 bg-[#101014] px-4 py-2.5 text-sm text-white outline-none focus:border-[#E50914]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-zinc-300">New Password</label>
            <input
              type="password"
              value={form.newPassword}
              onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
              placeholder="Minimum 6 characters"
              className="w-full rounded-xl border border-zinc-700 bg-[#101014] px-4 py-2.5 text-sm text-white outline-none focus:border-[#E50914]"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-[#E50914] px-6 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}
