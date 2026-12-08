
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StarRating from './StarRating';

export default function BookReviews({ bookId, reviews = [], onReviewAdded }) {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [expanded, setExpanded] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const visibleReviews = expanded ? reviews : reviews.slice(0, 3);
  const hasMoreThanThree = reviews.length > 3;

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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 id="reviews-heading" className="text-2xl font-bold text-charcoal dark:text-linen">
            Reader Reviews
          </h2>
          <p className="text-sm text-charcoal-muted dark:text-gray-300">
            {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'} (up to 12 per book)
          </p>
        </div>
      </div>

      {/* Review List or Empty Fallback */}
      {reviews.length === 0 ? (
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
                  {rev.createdAt && (
                    <span className="text-xs text-charcoal-muted dark:text-gray-400">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </span>
                  )}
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

      {/* Submission Form for Logged-in Users */}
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