import { useEffect, useState } from 'react';
import { usersApi } from '../api/adminApi';
import { getErrorMessage } from '../api/client';
import Badge from '../components/Badge';
import ConfirmDialog from '../components/ConfirmDialog';
import DataTable from '../components/DataTable';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function CustomersPage() {
  const toast = useToast();
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [target, setTarget] = useState(null);

  const load = () => {
    setLoading(true);
    usersApi.list()
      .then(setUsers)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleToggle = async () => {
    const nextStatus = target.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    try {
      await usersApi.updateStatus(target.id, nextStatus);
      toast.success(`User ${nextStatus === 'SUSPENDED' ? 'suspended' : 'reactivated'}`);
      setTarget(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const columns = [
    { header: 'Name', render: (u) => <span className="font-semibold text-zinc-900">{u.name}</span> },
    { header: 'Email', key: 'email' },
    { header: 'Role', render: (u) => <Badge value={u.role} /> },
    { header: 'Status', render: (u) => <Badge value={u.status} /> },
    { header: 'Joined', render: (u) => new Date(u.createdAt).toLocaleDateString() },
    {
      header: 'Action',
      render: (u) =>
        u.id === currentUser?.id ? (
          <span className="text-xs text-zinc-400">Current admin</span>
        ) : (
          <button
            onClick={() => setTarget(u)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              u.status === 'ACTIVE'
                ? 'border border-red-200 text-red-600 hover:bg-red-50'
                : 'border border-emerald-200 text-emerald-700 hover:bg-emerald-50'
            }`}
          >
            {u.status === 'ACTIVE' ? 'Suspend' : 'Reactivate'}
          </button>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-zinc-900">Customer & User Management</h2>
        <p className="text-sm text-zinc-500">View accounts and suspend or reactivate customers</p>
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <DataTable
          columns={columns}
          data={users}
          searchKeys={['name', 'email']}
          filterConfig={{
            key: 'status',
            allLabel: 'All Statuses',
            options: [
              { value: 'ACTIVE', label: 'Active' },
              { value: 'SUSPENDED', label: 'Suspended' },
            ],
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(target)}
        title={target?.status === 'ACTIVE' ? 'Suspend User' : 'Reactivate User'}
        message={`${target?.status === 'ACTIVE' ? 'Suspend' : 'Reactivate'} account "${target?.email}"? Suspended users cannot log in or book tickets.`}
        confirmLabel={target?.status === 'ACTIVE' ? 'Suspend' : 'Reactivate'}
        danger={target?.status === 'ACTIVE'}
        onConfirm={handleToggle}
        onCancel={() => setTarget(null)}
      />
    </div>
  );
}
