
import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import AdminNav from './AdminNav';
import SkeletonLoader from '../../components/SkeletonLoader';

export default function AdminBorrowRequests() {
  const { showToast } = useToast();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/borrow-requests');
      setRequests(Array.isArray(res.data) ? res.data : []);
    } catch {
      showToast('Failed to load borrow requests.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleStatusUpdate = async (id, status) => {
    try {
      const res = await api.patch(`/admin/borrow-requests/${id}`, { status });
      setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, ...res.data } : r)));
      showToast(`Request marked as ${status}.`, 'success');
    } catch (err) {
      const msg = err.response?.data?.message || 'Could not update request status.';
      showToast(msg, 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-charcoal dark:text-linen">Borrow Requests Management</h1>
        <p className="text-sm text-charcoal-muted dark:text-gray-300">
          Approve patron requests, mark books borrowed, and process returns with automatic KSh fine calculation
        </p>
      </div>

      <AdminNav />

      {loading ? (
        <SkeletonLoader count={3} />
      ) : requests.length === 0 ? (
        <div className="rounded-2xl bg-linen dark:bg-charcoal border border-gray-200 dark:border-gray-700 p-8 text-center">
          <p className="text-sm text-charcoal-muted dark:text-gray-300">No borrow requests found.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-700 bg-linen dark:bg-charcoal">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 dark:border-gray-700 bg-white/60 dark:bg-charcoal-slate text-xs uppercase text-charcoal-muted dark:text-gray-400">
              <tr>
                <th className="px-4 py-3.5">Patron</th>
                <th className="px-4 py-3.5">Book</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Due Date</th>
                <th className="px-4 py-3.5">Fine (KSh)</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {requests.map((req) => (
                <tr key={req.id}>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-charcoal dark:text-linen">
                      {req.user?.name || `User #${req.userId}`}
                    </p>
                    <p className="text-xs text-charcoal-muted dark:text-gray-400">{req.user?.email || ''}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-charcoal dark:text-linen">{req.bookTitle}</p>
                    <p className="text-xs text-charcoal-muted dark:text-gray-400">by {req.bookAuthor}</p>
                  </td>
                  <td className="px-4 py-3.5 font-semibold">{req.status}</td>
                  <td className="px-4 py-3.5">
                    {req.dueDate ? new Date(req.dueDate).toLocaleDateString() : '-'}
                  </td>
                  <td className="px-4 py-3.5 font-semibold">
                    <span className={Number(req.fineAmount) > 0 ? 'text-terracotta' : ''}>
                      KSh {Number(req.fineAmount || 0).toLocaleString()}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right space-x-2">
                    {req.status === 'REQUESTED' && (
                      <button
                        type="button"
                        onClick={() => handleStatusUpdate(req.id, 'APPROVED')}
                        className="px-3 py-1.5 rounded-lg bg-sage text-white text-xs font-semibold hover:bg-sage-hover transition"
                      >
                        Approve
                      </button>
                    )}
                    {(req.status === 'REQUESTED' || req.status === 'APPROVED') && (
                      <button
                        type="button"
                        onClick={() => handleStatusUpdate(req.id, 'BORROWED')}
                        className="px-3 py-1.5 rounded-lg bg-charcoal text-white text-xs font-semibold hover:opacity-90 transition"
                      >
                        Mark Borrowed
                      </button>
                    )}
                    {(req.status === 'BORROWED' || req.status === 'OVERDUE') && (
                      <button
                        type="button"
                        onClick={() => handleStatusUpdate(req.id, 'RETURNED')}
                        className="px-3 py-1.5 rounded-lg bg-terracotta text-white text-xs font-semibold hover:bg-terracotta-hover transition"
                      >
                        Mark Returned
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}