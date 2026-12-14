
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useReadingList } from '../context/ReadingListContext';
import { useToast } from '../context/ToastContext';
import { BookOpenIcon, BookmarkIcon, PrinterIcon, TrashIcon } from '../components/Icons';

export default function ReadingListPage() {
  const { readingList, removeFromReadingList, clearReadingList } = useReadingList();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [submitting, setSubmitting] = useState(false);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [availabilityMap, setAvailabilityMap] = useState({});
  const [loadingAvailability, setLoadingAvailability] = useState(false);

  // Confirmation dialog state: null | { type: 'clear' } | { type: 'remove', book: object }
  const [confirmAction, setConfirmAction] = useState(null);

  useEffect(() => {
    let mounted = true;
    if (readingList.length === 0) {
      setAvailabilityMap({});
      setSelectionMode(false);
      setSelectedIds([]);
      return;
    }

    async function checkAvailability() {
      setLoadingAvailability(true);
      try {
        const results = await Promise.all(
          readingList.map((book) =>
            api
              .get(`/books/${book.id}`)
              .then((res) => ({
                id: book.id,
                availableCopies:
                  typeof res.data?.availableCopies === 'number'
                    ? res.data.availableCopies
                    : typeof book.availableCopies === 'number'
                    ? book.availableCopies
                    : 1,
                totalCopies: res.data?.totalCopies ?? book.totalCopies ?? 1,
              }))
              .catch(() => ({
                id: book.id,
                availableCopies:
                  typeof book.availableCopies === 'number' ? book.availableCopies : 1,
                totalCopies: book.totalCopies ?? 1,
              }))
          )
        );

        if (!mounted) return;
        const map = {};
        results.forEach((item) => {
          map[item.id] = item;
        });
        setAvailabilityMap(map);
      } finally {
        if (mounted) setLoadingAvailability(false);
      }
    }

    checkAvailability();
    return () => {
      mounted = false;
    };
  }, [readingList]);

  const isBookAvailable = (book) => {
    const live = availabilityMap[book.id];
    const copies =
      typeof live?.availableCopies === 'number'
        ? live.availableCopies
        : typeof book.availableCopies === 'number'
        ? book.availableCopies
        : 1;
    return copies > 0;
  };

  const handleConfirmAction = () => {
    if (!confirmAction) return;

    if (confirmAction.type === 'clear') {
      clearReadingList();
      setSelectionMode(false);
      setSelectedIds([]);
      setAvailabilityMap({});
      showToast('Reading list cleared.', 'info');
    } else if (confirmAction.type === 'remove' && confirmAction.book) {
      const targetBook = confirmAction.book;
      removeFromReadingList(targetBook.id);
      setSelectedIds((prev) => prev.filter((id) => id !== Number(targetBook.id)));
      showToast(`Removed "${targetBook.title}" from your reading list.`, 'info');
    }

    setConfirmAction(null);
  };

  const handleActivateSelection = () => {
    if (readingList.length === 0) return;

    if (!isAuthenticated) {
      showToast('Please log in to submit a borrow request.', 'info');
      navigate('/login', { state: { from: { pathname: '/reading-list' } } });
      return;
    }

    const availableIds = readingList
      .filter((book) => isBookAvailable(book))
      .map((book) => Number(book.id));

    if (availableIds.length === 0) {
      showToast('None of the saved books currently have available copies to borrow.', 'error');
      return;
    }

    setSelectionMode(true);
    setSelectedIds(availableIds);
  };

  const toggleBookSelection = (book) => {
    if (!isBookAvailable(book)) return;
    const numericId = Number(book.id);
    setSelectedIds((prev) =>
      prev.includes(numericId)
        ? prev.filter((id) => id !== numericId)
        : [...prev, numericId]
    );
  };

  const handleConfirmBorrowRequest = async () => {
    if (!isAuthenticated) {
      showToast('Please log in to submit a borrow request.', 'info');
      navigate('/login', { state: { from: { pathname: '/reading-list' } } });
      return;
    }

    if (selectedIds.length === 0) {
      showToast('Select at least one available book to borrow.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/borrow-requests', {
        bookIds: selectedIds,
      });

      showToast(
        `Borrow request submitted for ${selectedIds.length} ${
          selectedIds.length === 1 ? 'book' : 'books'
        }.`,
        'success'
      );
      setSelectionMode(false);
      setSelectedIds([]);
      navigate('/my-activity');
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        'Could not submit borrow request. Some books may already be requested or unavailable.';
      showToast(Array.isArray(msg) ? msg.join(', ') : msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-charcoal dark:text-linen">My Reading List</h1>
          <p className="text-sm text-charcoal-muted dark:text-gray-300">
            {readingList.length} {readingList.length === 1 ? 'title' : 'titles'} saved locally for quick access
          </p>
        </div>

        {readingList.length > 0 && (
          <div className="no-print flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-charcoal text-sm font-semibold hover:bg-linen dark:hover:bg-gray-800 transition"
            >
              <PrinterIcon className="w-4 h-4" />
              <span>Print List</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmAction({ type: 'clear' })}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-terracotta text-terracotta text-sm font-semibold hover:bg-terracotta/10 transition"
            >
              <TrashIcon className="w-4 h-4" />
              <span>Clear List</span>
            </button>

            {!selectionMode ? (
              <button
                type="button"
                onClick={handleActivateSelection}
                disabled={loadingAvailability}
                className="px-5 py-2 rounded-xl bg-sage hover:bg-sage-hover text-white text-sm font-semibold shadow-sm disabled:opacity-50 transition"
              >
                {loadingAvailability ? 'Checking Copies...' : 'Submit Borrow Request'}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setSelectionMode(false);
                    setSelectedIds([]);
                  }}
                  className="px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 text-sm font-semibold hover:bg-linen dark:hover:bg-gray-800 transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmBorrowRequest}
                  disabled={submitting || selectedIds.length === 0}
                  className="px-5 py-2 rounded-xl bg-sage hover:bg-sage-hover text-white text-sm font-semibold shadow-sm disabled:opacity-50 transition"
                >
                  {submitting
                    ? 'Submitting...'
                    : `Confirm & Borrow (${selectedIds.length})`}
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {selectionMode && readingList.length > 0 && (
        <div className="no-print p-4 rounded-2xl bg-sage/10 border border-sage/30 text-sm text-charcoal dark:text-linen flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <span>
            Select the available books you wish to borrow, then click{' '}
            <strong>Confirm &amp; Borrow</strong>. Unavailable titles cannot be selected.
          </span>
          <span className="text-xs font-semibold text-sage dark:text-sage-light">
            {selectedIds.length} selected
          </span>
        </div>
      )}

      {readingList.length === 0 ? (
        <div className="rounded-2xl bg-linen dark:bg-charcoal border border-gray-200 dark:border-gray-700 p-12 text-center space-y-4">
          <BookmarkIcon className="w-12 h-12 text-sage dark:text-sage-light mx-auto" />
          <h2 className="text-xl font-bold text-charcoal dark:text-linen">Your reading list is empty</h2>
          <p className="text-sm text-charcoal-muted dark:text-gray-300 max-w-md mx-auto">
            Browse the library catalog and save books you plan to read or borrow next.
          </p>
          <Link
            to="/catalog"
            className="inline-block px-6 py-2.5 rounded-xl bg-sage text-white text-sm font-semibold hover:bg-sage-hover transition"
          >
            Browse Catalog
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {readingList.map((book) => {
            const available = isBookAvailable(book);
            const liveInfo = availabilityMap[book.id];
            const availableCopies =
              typeof liveInfo?.availableCopies === 'number'
                ? liveInfo.availableCopies
                : typeof book.availableCopies === 'number'
                ? book.availableCopies
                : 1;
            const isChecked = selectedIds.includes(Number(book.id));

            return (
              <div
                key={book.id}
                onClick={() => {
                  if (selectionMode && available) {
                    toggleBookSelection(book);
                  }
                }}
                className={`rounded-2xl bg-linen dark:bg-charcoal border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition ${
                  selectionMode && available ? 'cursor-pointer' : ''
                } ${
                  selectionMode && isChecked
                    ? 'border-sage ring-2 ring-sage/25'
                    : 'border-gray-200 dark:border-gray-700'
                } ${!available ? 'opacity-85' : ''}`}
              >
                <div className="flex items-start sm:items-center gap-4">
                  {selectionMode && (
                    <div className="pt-1 sm:pt-0" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={available && isChecked}
                        disabled={!available}
                        onChange={() => toggleBookSelection(book)}
                        aria-label={`Select ${book.title} for borrowing`}
                        className="w-5 h-5 rounded border-gray-300 text-sage focus:ring-sage disabled:opacity-40 disabled:cursor-not-allowed"
                      />
                    </div>
                  )}

                  <div className="w-12 h-16 rounded-lg bg-sage-tint dark:bg-charcoal-slate flex-shrink-0 overflow-hidden flex items-center justify-center">
                    {book.coverImage ? (
                      <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" />
                    ) : (
                      <BookOpenIcon className="w-6 h-6 text-sage dark:text-sage-light" />
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-sage dark:text-sage-light">
                        {book.genreName || 'General'}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          available
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-terracotta/15 text-terracotta'
                        }`}
                      >
                        {available ? `${availableCopies} available` : 'Unavailable (0 copies)'}
                      </span>
                    </div>

                    <Link
                      to={`/books/${book.id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="block text-lg font-bold text-charcoal dark:text-linen hover:underline"
                    >
                      {book.title}
                    </Link>
                    <p className="text-sm text-charcoal-muted dark:text-gray-300">
                      by {book.author} {book.isbn ? `• ISBN: ${book.isbn}` : ''}
                    </p>

                    {!available && (
                      <p className="text-xs font-medium text-terracotta">
                        Not available for borrowing — all library copies are currently checked out.
                      </p>
                    )}
                  </div>
                </div>

                <div
                  className="no-print flex items-center gap-2 self-end sm:self-center"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Link
                    to={`/books/${book.id}`}
                    className="px-3.5 py-2 rounded-xl border border-gray-300 dark:border-gray-600 text-xs font-semibold hover:bg-white dark:hover:bg-gray-800 transition"
                  >
                    Details
                  </Link>
                  <button
                    type="button"
                    onClick={() => setConfirmAction({ type: 'remove', book })}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold text-terracotta hover:bg-terracotta/10 transition"
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmAction && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-modal-title"
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
          onClick={() => setConfirmAction(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-linen dark:bg-charcoal border border-gray-200 dark:border-gray-700 p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-terracotta/15 text-terracotta flex items-center justify-center flex-shrink-0">
                <TrashIcon className="w-5 h-5" />
              </div>
              <h2
                id="confirm-modal-title"
                className="text-lg font-bold text-charcoal dark:text-linen"
              >
                {confirmAction.type === 'clear'
                  ? 'Clear Reading List?'
                  : 'Remove Book from List?'}
              </h2>
            </div>

            <p className="text-sm text-charcoal-muted dark:text-gray-300 leading-relaxed">
              {confirmAction.type === 'clear' ? (
                <>
                  Are you sure you want to remove all{' '}
                  <strong className="text-charcoal dark:text-linen">
                    {readingList.length} {readingList.length === 1 ? 'book' : 'books'}
                  </strong>{' '}
                  from your reading list? This action cannot be undone.
                </>
              ) : (
                <>
                  Are you sure you want to remove{' '}
                  <strong className="text-charcoal dark:text-linen">
                    &ldquo;{confirmAction.book?.title}&rdquo;
                  </strong>{' '}
                  from your reading list?
                </>
              )}
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 text-sm font-semibold text-charcoal dark:text-linen hover:bg-white dark:hover:bg-gray-800 transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmAction}
                className="px-4 py-2 rounded-xl bg-terracotta hover:opacity-90 text-white text-sm font-semibold shadow-sm transition"
              >
                {confirmAction.type === 'clear' ? 'Yes, Clear List' : 'Yes, Remove'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}