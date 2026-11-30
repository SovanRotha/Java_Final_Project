import { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import { bookingsApi } from '../api/adminApi';
import { getErrorMessage } from '../api/client';
import Badge from '../components/Badge';
import ConfirmDialog from '../components/ConfirmDialog';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import Spinner from '../components/Spinner';
import { useToast } from '../context/ToastContext';

export default function BookingsPage() {
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);
  const [statusTarget, setStatusTarget] = useState(null);

  const load = () => {
    setLoading(true);
    bookingsApi.list()
      .then(setBookings)
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleStatusChange = async () => {
    const next = statusTarget.status === 'CONFIRMED' ? 'CANCELLED' : 'CONFIRMED';
    try {
      await bookingsApi.updateStatus(statusTarget.id, next);
      toast.success(`Booking marked ${next}`);
      setStatusTarget(null);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const columns = [
    { header: 'Booking ID', render: (b) => <span className="font-bold text-zinc-900">{b.bookingCode}</span> },
    { header: 'Customer', render: (b) => <div><p className="font-medium text-zinc-900">{b.userName}</p><p className="text-xs text-zinc-500">{b.userEmail}</p></div> },
    { header: 'Movie', render: (b) => b.showtime?.movieTitle },
    { header: 'Cinema & Hall', render: (b) => `${b.showtime?.cinemaName} · ${b.showtime?.hallName} (${b.showtime?.hallType})` },
    { header: 'Seats', render: (b) => b.seats?.map((s) => s.seatLabel).join(', ') },
    { header: 'Total', render: (b) => <span className="font-semibold">${Number(b.total).toFixed(2)}</span> },
    { header: 'Status', render: (b) => <Badge value={b.status} /> },
    {
      header: 'Actions',
      render: (b) => (
        <div className="flex gap-2">
          <button onClick={() => setDetail(b)} className="rounded-lg border border-zinc-200 p-1.5 text-zinc-600 hover:bg-zinc-100" title="View details">
            <Eye className="h-4 w-4" />
          </button>
          <button
            onClick={() => setStatusTarget(b)}
            className="rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-semibold hover:bg-zinc-100"
          >
            {b.status === 'CONFIRMED' ? 'Cancel' : 'Restore'}
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-zinc-900">Booking Management</h2>
        <p className="text-sm text-zinc-500">Inspect customer tickets, snacks, and manage booking status</p>
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <DataTable
          columns={columns}
          data={bookings}
          searchKeys={['bookingCode', 'userName', 'userEmail', (b) => b.showtime?.movieTitle]}
          filterConfig={{
            key: 'status',
            allLabel: 'All Statuses',
            options: [
              { value: 'CONFIRMED', label: 'Confirmed' },
              { value: 'CANCELLED', label: 'Cancelled' },
            ],
          }}
        />
      )}

      <Modal open={Boolean(detail)} title={`Booking ${detail?.bookingCode}`} onClose={() => setDetail(null)}>
        {detail && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 rounded-xl bg-zinc-50 p-4">
              <div><p className="text-xs text-zinc-500">Customer</p><p className="font-semibold">{detail.userName}</p></div>
              <div><p className="text-xs text-zinc-500">Status</p><Badge value={detail.status} /></div>
              <div><p className="text-xs text-zinc-500">Movie</p><p className="font-semibold">{detail.showtime?.movieTitle}</p></div>
              <div><p className="text-xs text-zinc-500">Showtime</p><p className="font-semibold">{detail.showtime?.showDate} {String(detail.showtime?.startTime).slice(0, 5)}</p></div>
              <div><p className="text-xs text-zinc-500">Seats ({detail.ticketQuantity})</p><p className="font-semibold">{detail.seats?.map((s) => s.seatLabel).join(', ')}</p></div>
              <div><p className="text-xs text-zinc-500">Payment</p><p className="font-semibold">{detail.paymentMethod} ({detail.payment?.status})</p></div>
            </div>
            {detail.snacks?.length > 0 && (
              <div>
                <p className="mb-1.5 font-semibold text-zinc-800">Snacks & Drinks</p>
                <div className="divide-y divide-zinc-100 rounded-xl border border-zinc-200 px-3">
                  {detail.snacks.map((sn) => (
                    <div key={sn.id} className="flex justify-between py-2">
                      <span>{sn.itemName} × {sn.quantity}</span>
                      <span className="font-medium">${Number(sn.lineTotal).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="flex justify-between border-t pt-3 text-base font-bold">
              <span>Total</span>
              <span className="text-[#E50914]">${Number(detail.total).toFixed(2)}</span>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(statusTarget)}
        title="Update Booking Status"
        message={`Change ${statusTarget?.bookingCode} to ${statusTarget?.status === 'CONFIRMED' ? 'CANCELLED (releases seats & refunds paid payment)' : 'CONFIRMED'}?`}
        confirmLabel="Confirm Change"
        danger={statusTarget?.status === 'CONFIRMED'}
        onConfirm={handleStatusChange}
        onCancel={() => setStatusTarget(null)}
      />
    </div>
  );
}
