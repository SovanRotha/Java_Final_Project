import { useEffect, useState } from 'react';
import { paymentsApi } from '../api/adminApi';
import { getErrorMessage } from '../api/client';
import Badge from '../components/Badge';
import DataTable from '../components/DataTable';
import FormField, { inputCls } from '../components/FormField';
import Modal from '../components/Modal';
import Spinner from '../components/Spinner';
import { useToast } from '../context/ToastContext';

const STATUSES = ['PENDING', 'PAID', 'FAILED', 'REFUNDED'];

export default function PaymentsPage() {
  const toast = useToast();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ status: 'PAID', transactionReference: '' });

  const load = () => {
    setLoading(true);
    paymentsApi.list()
      .then(setPayments)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await paymentsApi.updateStatus(editing.id, form);
      toast.success('Payment status updated');
      setEditing(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const columns = [
    { header: 'Booking', render: (p) => <span className="font-bold text-zinc-900">{p.bookingCode}</span> },
    { header: 'Customer', key: 'customerName' },
    { header: 'Movie', key: 'movieTitle' },
    { header: 'Method', key: 'paymentMethod' },
    { header: 'Amount', render: (p) => <span className="font-semibold">${Number(p.amount).toFixed(2)}</span> },
    { header: 'Reference', render: (p) => <span className="font-mono text-xs">{p.transactionReference || '—'}</span> },
    { header: 'Status', render: (p) => <Badge value={p.status} /> },
    {
      header: 'Action',
      render: (p) => (
        <button
          onClick={() => {
            setEditing(p);
            setForm({ status: p.status, transactionReference: p.transactionReference || '' });
          }}
          className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-semibold hover:bg-zinc-100"
        >
          Update Status
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-zinc-900">Payment Transactions</h2>
        <p className="text-sm text-zinc-500">View payment history and confirm cash or refund transactions</p>
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <DataTable
          columns={columns}
          data={payments}
          searchKeys={['bookingCode', 'customerName', 'movieTitle', 'transactionReference']}
          filterConfig={{
            key: 'status',
            allLabel: 'All Statuses',
            options: STATUSES.map((s) => ({ value: s, label: s })),
          }}
        />
      )}

      <Modal open={Boolean(editing)} title={`Update Payment (${editing?.bookingCode})`} onClose={() => setEditing(null)}>
        <form onSubmit={handleSave} className="space-y-4">
          <FormField label="Payment Status" required>
            <select className={inputCls} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </FormField>
          <FormField label="Transaction Reference">
            <input className={inputCls} value={form.transactionReference} onChange={(e) => setForm({ ...form, transactionReference: e.target.value })} />
          </FormField>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setEditing(null)} className="rounded-xl border border-zinc-300 px-4 py-2 text-sm">Cancel</button>
            <button type="submit" className="rounded-xl bg-[#E50914] px-4 py-2 text-sm font-semibold text-white">Save</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
