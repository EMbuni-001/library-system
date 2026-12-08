
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import SkeletonLoader from '../components/SkeletonLoader';

const statusColors = {
  REQUESTED: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  APPROVED: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300',
  BORROWED: 'bg-sage/20 text-sage dark:text-sage-light',
  RETURNED: 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
  OVERDUE: 'bg-terracotta text-white',
  CANCELLED: 'bg-gray-200 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
  CONFIRMED: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
};

export default function MyActivityPage() {
  const [borrows, setBorrows] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function loadActivity() {
      try {
        const [borrowRes, bookingRes] = await Promise.all([
          api.get('/borrow-requests/my').catch(() => ({ data: [] })),
          api.get('/bookings/my').catch(() => ({ data: [] })),
        ]);
        if (!mounted) return;
        setBorrows(Array.isArray(borrowRes.data) ? borrowRes.data : []);
        setBookings(Array.isArray(bookingRes.data) ? bookingRes.data : []);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadActivity();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <SkeletonLoader count={4} />
      </div>
    );
  }

  const totalFines = borrows.reduce((sum, b) => sum + (Number(b.fineAmount) || 0), 0);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-3xl font-bold text-charcoal dark:text-linen">
            Borrowed Books &amp; Booked Spaces
          </h1>
          <p className="text-sm text-charcoal-muted dark:text-gray-300">
            Track your active borrow requests, due dates, fines, and study room reservations
          </p>
        </div>

        <div className="px-4 py-2 rounded-xl bg-linen dark:bg-charcoal border border-gray-200 dark:border-gray-700 text-sm font-semibold">
          Total Amount Due:{' '}
          <span className={totalFines > 0 ? 'text-terracotta' : 'text-sage dark:text-sage-light'}>
            KSh {totalFines.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Borrowed Books Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-charcoal dark:text-linen">Borrow Requests &amp; History</h2>
          <Link to="/catalog" className="text-sm font-semibold text-sage dark:text-sage-light hover:underline">
            Browse more books
          </Link>
        </div>

        {borrows.length === 0 ? (
          <div className="rounded-2xl bg-linen dark:bg-charcoal border border-gray-200 dark:border-gray-700 p-8 text-center">
            <p className="text-sm text-charcoal-muted dark:text-gray-300">
              You have not requested any books yet.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-gray-200 dark:border-gray-700 bg-linen dark:bg-charcoal">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-gray-200 dark:border-gray-700 bg-white/60 dark:bg-charcoal-slate text-xs uppercase text-charcoal-muted dark:text-gray-400">
                <tr>
                  <th className="px-4 py-3.5">Book</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Requested</th>
                  <th className="px-4 py-3.5">Due Date</th>
                  <th className="px-4 py-3.5">Fine (KSh)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {borrows.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-charcoal dark:text-linen">{item.bookTitle}</p>
                      <p className="text-xs text-charcoal-muted dark:text-gray-400">by {item.bookAuthor}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${statusColors[item.status] || ''}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-charcoal-muted dark:text-gray-300">
                      {item.requestDate ? new Date(item.requestDate).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-4 py-3.5 text-charcoal-muted dark:text-gray-300">
                      {item.dueDate ? new Date(item.dueDate).toLocaleDateString() : 'Pending approval'}
                    </td>
                    <td className="px-4 py-3.5 font-semibold">
                      <span className={Number(item.fineAmount) > 0 ? 'text-terracotta' : ''}>
                        KSh {Number(item.fineAmount || 0).toLocaleString()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Booked Spaces Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-charcoal dark:text-linen">Study Space Bookings</h2>
          <Link to="/spaces" className="text-sm font-semibold text-sage dark:text-sage-light hover:underline">
            Book another room
          </Link>
        </div>

        {bookings.length === 0 ? (
          <div className="rounded-2xl bg-linen dark:bg-charcoal border border-gray-200 dark:border-gray-700 p-8 text-center">
            <p className="text-sm text-charcoal-muted dark:text-gray-300">
              You have no upcoming or past study space bookings.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {bookings.map((bk) => (
              <div
                key={bk.id}
                className="rounded-2xl bg-linen dark:bg-charcoal border border-gray-200 dark:border-gray-700 p-5 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-charcoal dark:text-linen">
                    {bk.space?.name || `Study Space #${bk.spaceId}`}
                  </h3>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusColors[bk.status] || ''}`}>
                    {bk.status}
                  </span>
                </div>
                <p className="text-sm text-charcoal-muted dark:text-gray-300">
                  Date: <span className="font-medium text-charcoal dark:text-linen">{bk.date}</span>
                </p>
                <p className="text-sm text-charcoal-muted dark:text-gray-300">
                  Window: <span className="font-medium text-charcoal dark:text-linen">{bk.startTime} - {bk.endTime}</span>
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}