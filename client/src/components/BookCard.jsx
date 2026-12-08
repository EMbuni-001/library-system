
import React from 'react';
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext';
import { useToast } from '../context/ToastContext';
import { BookOpenIcon, BookmarkIcon } from './Icons';

export default function BookCard({ book }) {
  const { readingList, dispatch } = useReadingList();
  const { showToast } = useToast();

  const isSaved = readingList.some((item) => item.id === book.id);
  const isAvailable = Number(book.availableCopies) > 0;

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
    <article className="rounded-2xl bg-linen dark:bg-charcoal border border-gray-200 dark:border-gray-700 p-5 flex flex-col justify-between shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all">
      <div>
        {/* Cover Thumbnail */}
        <Link
          to={`/books/${book.id}`}
          aria-label={`View details for ${book.title}`}
          className="block h-44 rounded-xl bg-white dark:bg-charcoal-slate border border-gray-200 dark:border-gray-700 overflow-hidden mb-4 flex items-center justify-center"
        >
          {book.coverImage ? (
            <img
              src={book.coverImage}
              alt={book.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <BookOpenIcon className="w-12 h-12 text-sage/70 dark:text-sage-light/70" />
          )}
        </Link>

        {/* Genre & Availability Row */}
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sage/15 text-sage dark:text-sage-light">
            {book.genre?.name || 'Uncategorized'}
          </span>
          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
              isAvailable
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                : 'bg-terracotta/15 text-terracotta'
            }`}
          >
            {isAvailable ? `${book.availableCopies} Available` : 'Checked Out'}
          </span>
        </div>

        {/* Independent Title Hover (underline + darken) separate from card lift */}
        <Link
          to={`/books/${book.id}`}
          className="block text-lg font-bold text-charcoal dark:text-linen hover:text-black dark:hover:text-white hover:underline transition-colors mb-1 line-clamp-2"
        >
          {book.title}
        </Link>

        <p className="text-sm text-charcoal-muted dark:text-gray-300 mb-1">
          by <span className="font-medium">{book.author}</span>
        </p>
        {book.isbn && (
          <p className="text-xs text-charcoal-muted dark:text-gray-400 mb-4">
            ISBN: {book.isbn}
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="pt-3 border-t border-gray-200 dark:border-gray-700 flex items-center gap-2">
        <Link
          to={`/books/${book.id}`}
          className="flex-1 text-center py-2 px-3 rounded-xl border border-sage text-sage dark:text-sage-light dark:border-sage-light text-xs font-semibold hover:bg-sage hover:text-white dark:hover:bg-sage dark:hover:text-white transition"
        >
          View Book
        </Link>
        <button
          type="button"
          onClick={handleToggleReadingList}
          aria-pressed={isSaved}
          className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-semibold transition ${
            isSaved
              ? 'bg-terracotta text-white hover:bg-terracotta-hover'
              : 'bg-sage text-white hover:bg-sage-hover'
          }`}
        >
          <BookmarkIcon className="w-4 h-4" />
          <span>{isSaved ? 'Saved' : 'Reading List'}</span>
        </button>
      </div>
    </article>
  );
}