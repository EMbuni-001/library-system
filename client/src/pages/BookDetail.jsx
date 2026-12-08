
import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios';
import { useReadingList } from '../context/ReadingListContext';
import { useToast } from '../context/ToastContext';
import SkeletonLoader from '../components/SkeletonLoader';
import BookReviews from '../components/BookReviews';
import StarRating from '../components/StarRating';
import { recordRecentlyViewed } from './LandingPage';
import { BookOpenIcon, BookmarkIcon, ChevronRightIcon } from '../components/Icons';

export default function BookDetail() {
  const { id } = useParams();
  const { readingList, dispatch } = useReadingList();
  const { showToast } = useToast();

  const [book, setBook] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError('');

    async function loadBook() {
      try {
        const res = await api.get(`/books/${id}`);
        if (!mounted) return;
        const bookData = res.data;
        setBook(bookData);
        setReviews(Array.isArray(bookData.reviews) ? bookData.reviews : []);
        recordRecentlyViewed(bookData);

        // Fetch dedicated reviews if not nested on book response
        if (!Array.isArray(bookData.reviews)) {
          const revRes = await api.get(`/books/${id}/reviews`).catch(() => ({ data: [] }));
          if (mounted && Array.isArray(revRes.data)) {
            setReviews(revRes.data);
          }
        }
      } catch (err) {
        if (mounted) {
          setError(err.response?.data?.message || 'Book not found.');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadBook();
    return () => {
      mounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <SkeletonLoader count={3} />
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
        <div className="rounded-2xl bg-linen dark:bg-charcoal p-8 border border-gray-200 dark:border-gray-700">
          <h1 className="text-2xl font-bold text-charcoal dark:text-linen mb-2">Book Unavailable</h1>
          <p className="text-sm text-charcoal-muted dark:text-gray-300 mb-6">{error}</p>
          <Link
            to="/catalog"
            className="inline-block px-5 py-2.5 rounded-xl bg-sage text-white text-sm font-semibold hover:bg-sage-hover transition"
          >
            Back to Catalog
          </Link>
        </div>
      </div>
    );
  }

  const isSaved = readingList.some((item) => item.id === book.id);
  const isAvailable = Number(book.availableCopies) > 0;
  const averageRating =
    reviews.length > 0
      ? reviews.reduce((acc, r) => acc + Number(r.rating || 0), 0) / reviews.length
      : 0;

  const handleToggleReadingList = () => {
    if (isSaved) {
      dispatch({ type: 'REMOVE_BOOK', payload: book.id });
      showToast(`Removed "${book.title}" from Reading List`, 'info');
    } else {
      dispatch({
        type: 'ADD_BOOK',
        payload: {
          id: book.id,
          title: book.title,
          author: book.author,
          isbn: book.isbn,
          coverImage: book.coverImage || '',
          genreName: book.genre?.name || 'General',
        },
      });
      showToast(`Added "${book.title}" to Reading List`, 'success');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-charcoal-muted dark:text-gray-400 flex-wrap">
        <Link to="/" className="hover:text-sage dark:hover:text-sage-light transition">
          Home
        </Link>
        <ChevronRightIcon className="w-4 h-4" />
        <Link to="/catalog" className="hover:text-sage dark:hover:text-sage-light transition">
          Catalog
        </Link>
        <ChevronRightIcon className="w-4 h-4" />
        <span className="font-semibold text-charcoal dark:text-linen truncate max-w-xs sm:max-w-md">
          {book.title}
        </span>
      </nav>

      {/* Main Book Details Card */}
      <div className="rounded-2xl bg-linen dark:bg-charcoal border border-gray-200 dark:border-gray-700 p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 shadow-sm">
        <div className="md:col-span-4">
          <div className="aspect-[3/4] rounded-2xl bg-white dark:bg-charcoal-slate border border-gray-200 dark:border-gray-700 overflow-hidden flex items-center justify-center">
            {book.coverImage ? (
              <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" />
            ) : (
              <BookOpenIcon className="w-20 h-20 text-sage/60 dark:text-sage-light/60" />
            )}
          </div>
        </div>

        <div className="md:col-span-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-sage/15 text-sage dark:text-sage-light">
                {book.genre?.name || 'General'}
              </span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  isAvailable
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-terracotta/15 text-terracotta'
                }`}
              >
                {isAvailable
                  ? `${book.availableCopies} of ${book.totalCopies} Copies Available`
                  : 'All Copies Currently Borrowed'}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold text-charcoal dark:text-linen">
              {book.title}
            </h1>
            <p className="text-lg text-charcoal-muted dark:text-gray-300">
              Written by <span className="font-semibold text-charcoal dark:text-linen">{book.author}</span>
            </p>

            {reviews.length > 0 && (
              <div className="flex items-center gap-2">
                <StarRating rating={averageRating} readonly />
                <span className="text-sm font-semibold text-charcoal dark:text-linen">
                  {averageRating.toFixed(1)} / 5.0
                </span>
              </div>
            )}

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-sm">
              <div className="p-3 rounded-xl bg-white dark:bg-charcoal-slate border border-gray-200 dark:border-gray-700">
                <dt className="text-xs text-charcoal-muted dark:text-gray-400">ISBN</dt>
                <dd className="font-semibold text-charcoal dark:text-linen">{book.isbn || 'N/A'}</dd>
              </div>
              <div className="p-3 rounded-xl bg-white dark:bg-charcoal-slate border border-gray-200 dark:border-gray-700">
                <dt className="text-xs text-charcoal-muted dark:text-gray-400">Total Library Copies</dt>
                <dd className="font-semibold text-charcoal dark:text-linen">{book.totalCopies ?? 1}</dd>
              </div>
            </dl>
          </div>

          <div className="pt-4 border-t border-gray-200 dark:border-gray-700 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleToggleReadingList}
              className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold transition shadow-sm ${
                isSaved
                  ? 'bg-terracotta hover:bg-terracotta-hover text-white'
                  : 'bg-sage hover:bg-sage-hover text-white'
              }`}
            >
              <BookmarkIcon className="w-4 h-4" />
              <span>{isSaved ? 'Remove from Reading List' : 'Add to Reading List'}</span>
            </button>

            <Link
              to="/reading-list"
              className="px-5 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-charcoal-slate text-sm font-semibold text-charcoal dark:text-linen hover:bg-gray-50 dark:hover:bg-gray-800 transition"
            >
              Go to Reading List
            </Link>
          </div>
        </div>
      </div>

      {/* Book Reviews Section */}
      <BookReviews
        bookId={book.id}
        reviews={reviews}
        onReviewAdded={(newReview) => setReviews((prev) => [newReview, ...prev])}
      />
    </div>
  );
}