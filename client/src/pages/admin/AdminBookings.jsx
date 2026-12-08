
import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import AdminNav from './AdminNav';
import SkeletonLoader from '../../components/SkeletonLoader';

export default function AdminBookings() {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    api
      .get('/admin/bookings')
      .then((res) => {
        if (mounted) setBookings(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {
        if (mounted) showToast('Failed to load study space bookings.', 'error');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [showToast]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-charcoal dark:text-linen">Study Space Reservations</h1>
        <p className="text-sm text-charcoal-muted dark:text-gray-300">
          Inspect all scheduled patron study room bookings across the library
        </p>
      </div>

      <AdminNav />

      {loading ? (
        <SkeletonLoader count={3} />
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl bg-linen dark:bg-charcoal border border-gray-200 dark:border-gray-700 p-8 text-center">
          <p className="text-sm text-charcoal-muted dark:text-gray-300">No study space bookings found.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-700 bg-linen dark:bg-charcoal">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 dark:border-gray-700 bg-white/60 dark:bg-charcoal-slate text-xs uppercase text-charcoal-muted dark:text-gray-400">
              <tr>
                <th className="px-4 py-3.5">Space</th>
                <th className="px-4 py-3.5">Patron</th>
                <th className="px-4 py-3.5">Date</th>
                <th className="px-4 py-3.5">Time Slot</th>
                <th className="px-4 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {bookings.map((bk) => (
                <tr key={bk.id}>
                  <td className="px-4 py-3.5 font-semibold text-charcoal dark:text-linen">
                    {bk.space?.name || `Space #${bk.spaceId}`}
                  </td>
                  <td className="px-4 py-3.5">
                    {bk.user?.name || `User #${bk.userId}`}
                  </td>
                  <td className="px-4 py-3.5">{bk.date}</td>
                  <td className="px-4 py-3.5">
                    {bk.startTime} - {bk.endTime}
                  </td>
                  <td className="px-4 py-3.5 font-semibold text-sage dark:text-sage-light">
                    {bk.status}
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