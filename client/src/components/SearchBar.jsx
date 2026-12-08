
import React, { useEffect, useState } from 'react';
import { SearchIcon, XMarkIcon } from './Icons';

export default function SearchBar({ initialValue = '', onSearch }) {
  const [query, setQuery] = useState(initialValue);

  useEffect(() => {
    setQuery(initialValue);
  }, [initialValue]);

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(query.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [query, onSearch]);

  return (
    <div className="relative flex-1">
      <SearchIcon className="w-5 h-5 text-charcoal-muted dark:text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search books by title or author..."
        aria-label="Search books by title or author"
        className="w-full pl-10 pr-10 py-2.5 text-sm"
      />
      {query && (
        <button
          type="button"
          onClick={() => setQuery('')}
          aria-label="Clear search query"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-muted hover:text-charcoal dark:text-gray-400 dark:hover:text-white"
        >
          <XMarkIcon className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}