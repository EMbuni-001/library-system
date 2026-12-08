
import React from 'react';
import BookCard from './BookCard';
import SkeletonLoader from './SkeletonLoader';
import { BookOpenIcon } from './Icons';

export default function BookGrid({ books, loading, error, onResetFilters }) {
  if (loading) {
    return <SkeletonLoader count={6} />;
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-2xl bg-terracotta/10 border border-terracotta/40 p-8 text-center"
      >
        <p className="text-base font-semibold text-terracotta mb-2">
          Unable to load catalog books
        </p>
        <p className="text-sm text-charcoal-muted dark:text-gray-300 mb-4">{error}</p>
        {onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="px-4 py-2 rounded-xl bg-sage text-white text-sm font-semibold hover:bg-sage-hover transition"
          >
            Try Again
          </button>
        )}
      </div>
    );
  }

  if (!books || books.length === 0) {
    return (
      <div className="rounded-2xl bg-linen dark:bg-charcoal border border-gray-200 dark:border-gray-700 p-12 text-center">
        <BookOpenIcon className="w-12 h-12 text-sage dark:text-sage-light mx-auto mb-3" />
        <h3 className="text-lg font-bold text-charcoal dark:text-linen mb-1">
          No matching books found
        </h3>
        <p className="text-sm text-charcoal-muted dark:text-gray-300 mb-6 max-w-md mx-auto">
          Try adjusting your search keywords, changing the genre filter, or clearing active filters.
        </p>
        {onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="px-5 py-2.5 rounded-xl bg-sage hover:bg-sage-hover text-white text-sm font-semibold transition"
          >
            Reset Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {books.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}