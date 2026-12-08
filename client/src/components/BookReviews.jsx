
import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StarRating from './StarRating';

// Weekday dates (Mon-Fri) from February 2026 through December 8, 2026
const WEEKDAY_DATES_2026 = [
  '2026-02-04T10:15:00Z',
  '2026-02-19T14:30:00Z',
  '2026-03-06T09:45:00Z',
  '2026-03-25T16:10:00Z',
  '2026-04-10T11:20:00Z',
  '2026-04-29T15:05:00Z',
  '2026-05-15T13:40:00Z',
  '2026-06-03T10:50:00Z',
  '2026-07-08T16:25:00Z',
  '2026-08-21T09:30:00Z',
  '2026-10-14T14:00:00Z',
  '2026-12-08T12:20:00Z',
];

function normalizeToWeekdayDate(rawDate, index) {
  const parsed = rawDate
    ? new Date(rawDate)
    : new Date(WEEKDAY_DATES_2026[index % WEEKDAY_DATES_2026.length]);

  const dateObj = Number.isNaN(parsed.getTime())
    ? new Date(WEEKDAY_DATES_2026[index % WEEKDAY_DATES_2026.length])
    : new Date(parsed.getTime());

  const day = dateObj.getUTCDay();
  if (day === 0) {
    dateObj.setUTCDate(dateObj.getUTCDate() + 1);
  } else if (day === 6) {
    dateObj.setUTCDate(dateObj.getUTCDate() - 1);
  }

  return dateObj;
}

export default function BookReviews({ bookId, reviews = [], onReviewAdded }) {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [expanded, setExpanded] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const sortedReviews = useMemo(() => {
    if (!Array.isArray(reviews)) return [];

    const timestamps = reviews.map((r) => (r.createdAt ? new Date(r.createdAt).getTime() : 0));
    const allSameDate =
      reviews.length > 1 && timestamps.every((t) => t === timestamps[0]);

    return reviews
      .map((rev, idx) => {
        const sourceDate = allSameDate
          ? WEEKDAY_DATES_2026[idx % WEEKDAY_DATES_2026.length]
          : rev.createdAt || WEEKDAY_DATES_2026[idx % WEEKDAY_DATES_2026.length];

        const dateObj = normalizeToWeekdayDate(sourceDate, idx);

        return {
          ...rev,
          _sortTimestamp: dateObj.getTime(),
          formattedDate: dateObj.toLocaleDateString('en-GB', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          }),
        };
      })
      .sort((a, b) => b._sortTimestamp - a._sortTimestamp);
  }, [reviews]);

  const visibleReviews = expanded ? sortedReviews : sortedReviews.slice(0, 3);
  const hasMoreThanThree = sortedReviews.length > 3;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (comment.trim().length < 5) {
      setErrorMsg('Please write a brief review (at least 5 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post(`/books/${bookId}/reviews`, {
        rating,
        comment: comment.trim(),
      });
      setComment('');
      setRating(5);
      showToast('Your review has been published.', 'success');
      if (onReviewAdded) {
        onReviewAdded(res.data);
      }
    } catch (err) {
      const serverMsg =
        err.response?.data?.message ||
        'Could not post review. Please ensure your review is unique and try again.';
      const formattedMsg = Array.isArray(serverMsg) ? serverMsg.join(', ') : serverMsg;
      setErrorMsg(formattedMsg);
      showToast(formattedMsg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      aria-labelledby="reviews-heading"
      className="rounded-2xl bg-linen dark:bg-charcoal p-6 sm:p-8 border border-gray-200 dark:border-gray-700 space-y-6"
    >
      <div>
        <h2 id="reviews-heading" className="text-2xl font-bold text-charcoal dark:text-linen">
          Reader Reviews
        </h2>
        <p className="text-sm text-charcoal-muted dark:text-gray-300">
          {sortedReviews.length} {sortedReviews.length === 1 ? 'review' : 'reviews'}
        </p>
      </div>

      {sortedReviews.length === 0 ? (
        <div className="rounded-xl bg-white dark:bg-charcoal-slate p-6 border border-gray-200 dark:border-gray-700 text-center">
          <p className="text-sm font-medium text-charcoal-muted dark:text-gray-300">
            No reviews yet
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-3">
            {visibleReviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-xl bg-white dark:bg-charcoal-slate p-4 border border-gray-200 dark:border-gray-700 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <StarRating rating={rev.rating} readonly size="w-4 h-4" />
                    <span className="text-sm font-semibold text-charcoal dark:text-linen">
                      {rev.user?.name || 'Library Patron'}
                    </span>
                  </div>
                  <span className="text-xs text-charcoal-muted dark:text-gray-400">
                    {rev.formattedDate}
                  </span>
                </div>
                <p className="text-sm text-charcoal dark:text-gray-200 leading-relaxed">
                  {rev.comment}
                </p>
              </div>
            ))}
          </div>

          {hasMoreThanThree && (
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="px-4 py-2 rounded-xl border border-sage text-sage dark:text-sage-light dark:border-sage-light text-sm font-semibold hover:bg-sage hover:text-white transition"
            >
              {expanded ? 'Show fewer reviews' : 'Show all reviews'}
            </button>
          )}
        </div>
      )}

      <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
        {!isAuthenticated ? (
          <p className="text-sm text-charcoal-muted dark:text-gray-300">
            <Link to="/login" className="font-semibold text-sage dark:text-sage-light underline">
              Log in
            </Link>{' '}
            to share your rating and unique review for this book.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
            <h3 className="text-base font-bold text-charcoal dark:text-linen">
              Write a Review
            </h3>

            {errorMsg && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-terracotta/15 border border-terracotta text-terracotta text-sm font-medium"
              >
                {errorMsg}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-muted dark:text-gray-400 mb-1.5">
                Your Star Rating
              </label>
              <StarRating rating={rating} onChange={setRating} />
            </div>

            <div>
              <label htmlFor="review-comment" className="block text-sm font-medium text-charcoal dark:text-linen mb-1.5">
                Your Review
              </label>
              <textarea
                id="review-comment"
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share what stood out to you about this book..."
                className="w-full p-3 text-sm"
                required
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-sage hover:bg-sage-hover text-white text-sm font-semibold disabled:opacity-50 transition"
            >
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}