
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useReadingList } from '../context/ReadingListContext';
import { useToast } from '../context/ToastContext';
import { BookmarkIcon, BookOpenIcon, PrinterIcon } from '../components/Icons';

export default function ReadingListPage() {
  const { readingList, dispatch } = useReadingList();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [submitting, setSubmitting] = useState(false);

  const handleRemove = (book) => {
    dispatch({ type: 'REMOVE_BOOK', payload: book.id });
    showToast(`Removed "${book.title}" from your reading list.`, 'info');
  };

  const handleClearList = () => {
    dispatch({ type: 'CLEAR_LIST' });
    showToast('Reading list cleared.', 'info');
  };

  const handleSubmitBorrowRequests = async () => {
    if (!isAuthenticated) {
      showToast('Please log in to submit borrow requests.', 'info');
      navigate('/login', { state: { from: { pathname: '/reading-list' } } });
      return;
    }

    if (readingList.length === 0) return;

    setSubmitting(true);
    try {
      await Promise.all(
        readingList.map((book) =>
          api.post('/borrow-requests', {
            bookId: book.id,
          })
        )
      );

      dispatch({ type: 'CLEAR_LIST' });
      showToast('Borrow requests submitted! Track approval in My Activity.', 'success');
      navigate('/my-activity');
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        'One or more books could not be requested. Please check availability.';
      showToast(Array.isArray(msg) ? msg.join(', ') : msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Print-Only Header */}
      <div className="hidden print-only-header border-b pb-4 mb-4">
        <h1 className="text-2xl font-bold">Library Management - Personal Reading List</h1>
        <p className="text-sm text-gray-600">Printed on {new Date().toLocaleDateString()}</p>
      </div>

      {/* Screen Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-charcoal dark:text-linen">My Reading List</h1>
          <p className="text-sm text-charcoal-muted dark:text-gray-300">
            {readingList.length} {readingList.length === 1 ? 'book' : 'books'} saved for borrowing or printing
          </p>
        </div>

        {readingList.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5 no-print">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-charcoal text-sm font-semibold text-charcoal dark:text-linen hover:bg-linen dark:hover:bg-gray-800 transition"
            >
              <PrinterIcon className="w-4 h-4" />
              <span>Print Reading List</span>
            </button>

            <button
              type="button"
              onClick={handleClearList}
              className="px-4 py-2.5 rounded-xl border border-terracotta/50 text-terracotta text-sm font-semibold hover:bg-terracotta/10 transition"
            >
              Clear List
            </button>

            <button
              type="button"
              onClick={handleSubmitBorrowRequests}
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-sage hover:bg-sage-hover text-white text-sm font-semibold shadow-sm disabled:opacity-50 transition"
            >
              {submitting ? 'Submitting Requests...' : 'Submit Borrow Request'}
            </button>
          </div>
        )}
      </div>

      {readingList.length === 0 ? (
        <div className="rounded-2xl bg-linen dark:bg-charcoal border border-gray-200 dark:border-gray-700 p-12 text-center space-y-3">
          <BookmarkIcon className="w-12 h-12 text-sage dark:text-sage-light mx-auto" />
          <h2 className="text-xl font-bold text-charcoal dark:text-linen">
            Your reading list is empty
          </h2>
          <p className="text-sm text-charcoal-muted dark:text-gray-300 max-w-md mx-auto">
            Browse our catalog and save titles you want to borrow or print for your next library visit.
          </p>
          <div className="pt-2">
            <Link
              to="/catalog"
              className="inline-block px-6 py-2.5 rounded-xl bg-sage hover:bg-sage-hover text-white text-sm font-semibold transition"
            >
              Browse Catalog
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {readingList.map((book) => (
            <div
              key={book.id}
              className="rounded-2xl bg-linen dark:bg-charcoal border border-gray-200 dark:border-gray-700 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-20 rounded-xl bg-white dark:bg-charcoal-slate border border-gray-200 dark:border-gray-700 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {book.coverImage ? (
                    <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" />
                  ) : (
                    <BookOpenIcon className="w-6 h-6 text-sage dark:text-sage-light" />
                  )}
                </div>

                <div>
                  <span className="text-xs font-semibold text-sage dark:text-sage-light">
                    {book.genreName || 'General'}
                  </span>
                  <Link
                    to={`/books/${book.id}`}
                    className="block text-lg font-bold text-charcoal dark:text-linen hover:underline"
                  >
                    {book.title}
                  </Link>
                  <p className="text-sm text-charcoal-muted dark:text-gray-300">
                    by {book.author} {book.isbn ? `• ISBN: ${book.isbn}` : ''}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center no-print">
                <Link
                  to={`/books/${book.id}`}
                  className="px-3.5 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-charcoal-slate text-xs font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                >
                  Details
                </Link>
                <button
                  type="button"
                  onClick={() => handleRemove(book)}
                  className="px-3.5 py-2 rounded-xl bg-terracotta/15 text-terracotta hover:bg-terracotta hover:text-white text-xs font-semibold transition"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}