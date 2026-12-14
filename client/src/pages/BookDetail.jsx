
import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useReadingList } from '../context/ReadingListContext';
import { useToast } from '../context/ToastContext';
import { recordRecentlyViewed } from './LandingPage';
import BookReviews from '../components/BookReviews';
import StarRating from '../components/StarRating';
import SkeletonLoader from '../components/SkeletonLoader';
import { BookOpenIcon, BookmarkIcon, ChevronLeftIcon } from '../components/Icons';

function getFallbackCatalogUrl() {
  try {
    const raw = sessionStorage.getItem('lms_catalog_last_page');
    const parsed = Number.parseInt(raw || '1', 10);
    if (Number.isFinite(parsed) && parsed > 1) {
      return `/catalog?page=${parsed}`;
    }
  } catch {
    // Ignore sessionStorage errors
  }
  return '/catalog';
}

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user } = useAuth();
  const { isInReadingList, toggleReadingList } = useReadingList();
  const { showToast } = useToast();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [imgError, setImgError] = useState(false);
  const [borrowing, setBorrowing] = useState(false);

  const handleBackNavigation = (e) => {
    e.preventDefault();
    const hasHistoryBack =
      typeof window !== 'undefined' &&
      window.history &&
      window.history.state &&
      typeof window.history.state.idx === 'number' &&
      window.history.state.idx > 0;

    if (hasHistoryBack) {
      navigate(-1);
    } else {
      navigate(getFallbackCatalogUrl());
    }
  };

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError('');
    setImgError(false);

    api
      .get(`/books/${id}`)
      .then((res) => {
        if (!mounted) return;
        const payload = res.data?.book || res.data || null;
        if (!payload || typeof payload !== 'object') {
          setError('Book details were not found.');
          setBook(null);
          return;
        }
        setBook(payload);
        try {
          recordRecentlyViewed(payload, user);
        } catch {
          // Ignore storage issues
        }
      })
      .catch((err) => {
        if (!mounted) return;
        const msg = err.response?.data?.message || 'Book details could not be loaded.';
        setError(Array.isArray(msg) ? msg.join(', ') : msg);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [id, user]);

  const handleReviewAdded = (newReview) => {
    if (!newReview) return;
    setBook((prev) => {
      if (!prev) return prev;
      const existingReviews = Array.isArray(prev.reviews) ? prev.reviews : [];
      return {
        ...prev,
        reviews: [newReview, ...existingReviews],
      };
    });
  };

  const handleBorrowBook = async () => {
    if (!book) return;

    if (!isAuthenticated) {
      showToast('Please log in to submit a borrow request.', 'info');
      navigate('/login', { state: { from: location } });
      return;
    }

    const copies = Number(book.availableCopies ?? 0);
    if (copies <= 0) {
      showToast(`"${book.title}" has no available copies right now.`, 'error');
      return;
    }

    setBorrowing(true);
    try {
      await api.post('/borrow-requests', {
        bookId: Number(book.id),
      });
      showToast(`Borrow request submitted for "${book.title}".`, 'success');
      navigate('/my-activity');
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        'Could not submit borrow request for this book.';
      showToast(Array.isArray(msg) ? msg.join(', ') : msg, 'error');
    } finally {
      setBorrowing(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <SkeletonLoader count={2} />
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center space-y-4">
        <p className="text-lg font-semibold text-terracotta">{error || 'Book not found'}</p>
        <button
          type="button"
          onClick={handleBackNavigation}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sage text-white text-sm font-semibold"
        >
          <ChevronLeftIcon className="w-4 h-4" />
          <span>Go Back</span>
        </button>
      </div>
    );
  }

  const saved = typeof isInReadingList === 'function' ? isInReadingList(book.id) : false;
  const reviews = Array.isArray(book.reviews) ? book.reviews : [];
  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / reviews.length
      : 0;
  const availableCopies = Number(book.availableCopies ?? 0);
  const totalCopies = Number(book.totalCopies ?? availableCopies);
  const isAvailable = availableCopies > 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <a
          href={getFallbackCatalogUrl()}
          onClick={handleBackNavigation}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-sage dark:text-sage-light hover:underline"
        >
          <ChevronLeftIcon className="w-4 h-4" />
          <span>Back</span>
        </a>
      </div>

      {/* Main Book Card */}
      <article className="rounded-2xl bg-linen dark:bg-charcoal border border-gray-200 dark:border-gray-700 p-6 sm:p-8 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-4">
          <div className="aspect-[3/4] rounded-2xl bg-sage-tint dark:bg-charcoal-slate overflow-hidden border border-gray-200 dark:border-gray-700 flex items-center justify-center">
            {book.coverImage && !imgError ? (
              <img
                src={book.coverImage}
                alt={book.title || 'Book cover'}
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center p-6 space-y-2">
                <BookOpenIcon className="w-12 h-12 text-sage dark:text-sage-light mx-auto" />
                <p className="text-xs font-medium text-charcoal-muted dark:text-gray-400">
                  Cover unavailable
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="md:col-span-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-sage/15 text-sage dark:text-sage-light">
                {book.genre?.name || book.genreName || 'General'}
              </span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  isAvailable
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-terracotta/15 text-terracotta'
                }`}
              >
                {isAvailable
                  ? `Available (${availableCopies} of ${totalCopies} copies)`
                  : 'Checked Out (0 available)'}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold text-charcoal dark:text-linen leading-tight">
              {book.title || 'Untitled Book'}
            </h1>

            <p className="text-base text-charcoal-muted dark:text-gray-300">
              by <span className="font-semibold text-charcoal dark:text-linen">{book.author || 'Unknown Author'}</span>
            </p>

            {reviews.length > 0 && (
              <div className="flex items-center gap-2 pt-1">
                <StarRating rating={Math.round(averageRating)} readonly size="w-5 h-5" />
                <span className="text-sm font-semibold text-charcoal dark:text-linen">
                  {averageRating.toFixed(1)}
                </span>
                <span className="text-xs text-charcoal-muted dark:text-gray-400">
                  ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
                </span>
              </div>
            )}

            <div className="pt-2 text-sm text-charcoal-muted dark:text-gray-300 space-y-1">
              <p>
                <span className="font-semibold text-charcoal dark:text-linen">ISBN:</span>{' '}
                {book.isbn || 'N/A'}
              </p>
              <p>
                <span className="font-semibold text-charcoal dark:text-linen">Collection:</span>{' '}
                Main Campus Library
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-200 dark:border-gray-700 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleBorrowBook}
              disabled={!isAvailable || borrowing}
              className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition ${
                isAvailable
                  ? 'bg-sage text-white hover:bg-sage-hover shadow-sm'
                  : 'bg-gray-200 dark:bg-gray-800 text-gray-500 dark:text-gray-400 cursor-not-allowed'
              }`}
            >
              <BookOpenIcon className="w-5 h-5" />
              <span>
                {borrowing
                  ? 'Submitting Request...'
                  : isAvailable
                  ? 'Borrow This Book'
                  : 'Unavailable to Borrow'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => toggleReadingList(book)}
              className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition ${
                saved
                  ? 'bg-terracotta text-white hover:opacity-90'
                  : 'border border-sage text-sage dark:text-sage-light dark:border-sage-light hover:bg-sage hover:text-white'
              }`}
            >
              <BookmarkIcon className="w-5 h-5" filled={saved} />
              <span>{saved ? 'Saved in Reading List' : 'Add to Reading List'}</span>
            </button>

            <Link
              to="/reading-list"
              className="px-5 py-3 rounded-xl border border-gray-300 dark:border-gray-600 text-sm font-semibold hover:bg-white dark:hover:bg-gray-800 transition"
            >
              Go to Reading List
            </Link>
          </div>
        </div>
      </article>

      {/* Reviews Section */}
      <BookReviews
        bookId={book.id}
        reviews={reviews}
        onReviewAdded={handleReviewAdded}
      />
    </div>
  );
}