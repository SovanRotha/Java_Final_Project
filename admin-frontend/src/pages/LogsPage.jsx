import { useEffect, useState } from 'react';
import { dashboardApi } from '../api/adminApi';
import { getErrorMessage } from '../api/client';
import Badge from '../components/Badge';
import DataTable from '../components/DataTable';
import Spinner from '../components/Spinner';
import { useToast } from '../context/ToastContext';

export default function LogsPage() {
  const toast = useToast();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi.logs()
      .then(setLogs)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    { header: 'Timestamp', render: (l) => <span className="text-xs text-zinc-500">{new Date(l.createdAt).toLocaleString()}</span> },
    { header: 'Admin', render: (l) => <div><p className="font-medium text-zinc-900">{l.adminName}</p><p className="text-xs text-zinc-500">{l.adminEmail}</p></div> },
    { header: 'Action', render: (l) => <Badge value={l.action} /> },
    { header: 'Description', key: 'description' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-zinc-900">Admin Activity Logs</h2>
        <p className="text-sm text-zinc-500">Audit trail of administrator actions</p>
      </div>

      {loading ? <Spinner /> : <DataTable columns={columns} data={logs} searchKeys={['adminName', 'adminEmail', 'action', 'description']} />}
    </div>
  );
}
