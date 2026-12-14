
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import SearchBar from '../components/SearchBar';
import BookGrid from '../components/BookGrid';
import { ChevronLeftIcon, ChevronRightIcon } from '../components/Icons';

const PAGE_SIZE = 30;
const CATALOG_PAGE_STORAGE_KEY = 'lms_catalog_last_page';

function parsePositivePage(value) {
  const parsed = Number.parseInt(value || '', 10);
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : null;
}

function getInitialCatalogPage(searchParams) {
  const fromQuery = parsePositivePage(searchParams.get('page'));
  if (fromQuery) {
    return fromQuery;
  }

  try {
    const fromSession = parsePositivePage(
      sessionStorage.getItem(CATALOG_PAGE_STORAGE_KEY)
    );
    if (fromSession) {
      return fromSession;
    }
  } catch {
    // Ignore sessionStorage errors
  }

  return 1;
}

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const isInitialMountRef = useRef(true);

  const [books, setBooks] = useState([]);
  const [genres, setGenres] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('title');
  const [page, setPage] = useState(() => getInitialCatalogPage(searchParams));
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Keep sessionStorage and URL query in sync with active catalog page
  useEffect(() => {
    try {
      sessionStorage.setItem(CATALOG_PAGE_STORAGE_KEY, String(page));
    } catch {
      // Ignore sessionStorage errors
    }

    const currentQueryPage = parsePositivePage(searchParams.get('page'));
    if (currentQueryPage !== page) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set('page', String(page));
      setSearchParams(nextParams, { replace: true });
    }
  }, [page, searchParams, setSearchParams]);

  // If browser back/forward changes ?page= directly, sync state
  useEffect(() => {
    const queryPage = parsePositivePage(searchParams.get('page'));
    if (queryPage && queryPage !== page) {
      setPage(queryPage);
    }
  }, [searchParams]);

  useEffect(() => {
    let mounted = true;
    api
      .get('/genres')
      .then((res) => {
        if (!mounted) return;
        const list = Array.isArray(res.data)
          ? res.data
          : res.data?.items || res.data?.genres || [];
        setGenres(list);
      })
      .catch(() => {
        // Keep All Genres option available even if /genres fails
      });
    return () => {
      mounted = false;
    };
  }, []);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page,
        limit: PAGE_SIZE,
        sortBy,
      };
      if (selectedGenre) params.genreId = selectedGenre;
      if (searchQuery) params.search = searchQuery;

      const res = await api.get('/books', { params });
      const data = res.data;

      if (Array.isArray(data)) {
        setBooks(data);
        setTotalCount(data.length);
      } else {
        const items = Array.isArray(data?.items)
          ? data.items
          : Array.isArray(data?.books)
          ? data.books
          : Array.isArray(data?.data)
          ? data.data
          : [];
        setBooks(items);
        setTotalCount(
          typeof data?.total === 'number'
            ? data.total
            : typeof data?.count === 'number'
            ? data.count
            : items.length
        );
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load catalog books from the server.');
      setBooks([]);
    } finally {
      setLoading(false);
    }
  }, [page, selectedGenre, searchQuery, sortBy]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  const handleSearch = useCallback(
    (term) => {
      const normalized = term || '';
      if (isInitialMountRef.current) {
        isInitialMountRef.current = false;
        if (normalized === searchQuery) {
          return;
        }
      }
      setSearchQuery(normalized);
      setPage(1);
    },
    [searchQuery]
  );

  const handleGenreChange = (e) => {
    setSelectedGenre(e.target.value);
    setPage(1);
  };

  const handleSortChange = (e) => {
    setSortBy(e.target.value);
    setPage(1);
  };

  const handleResetFilters = () => {
    setSelectedGenre('');
    setSearchQuery('');
    setSortBy('title');
    setPage(1);
  };

  const startItem = totalCount === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(page * PAGE_SIZE, totalCount);
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-3xl font-bold text-charcoal dark:text-linen">Library Catalog</h1>
          <p className="text-sm text-charcoal-muted dark:text-gray-300">
            Search, filter by genre, and save titles to your reading list
          </p>
        </div>
        <div className="px-3.5 py-1.5 rounded-xl bg-linen dark:bg-charcoal border border-gray-200 dark:border-gray-700 text-sm font-semibold text-sage dark:text-sage-light self-start sm:self-auto">
          {totalCount} {totalCount === 1 ? 'Book' : 'Books'} Found
        </div>
      </div>

      <div className="rounded-2xl bg-linen dark:bg-charcoal p-4 sm:p-5 border border-gray-200 dark:border-gray-700 flex flex-col md:flex-row gap-3">
        <SearchBar initialValue={searchQuery} onSearch={handleSearch} />

        <div className="flex flex-col sm:flex-row gap-3">
          <select
            value={selectedGenre}
            onChange={handleGenreChange}
            aria-label="Filter by genre"
            className="px-3.5 py-2.5 text-sm font-medium min-w-[160px]"
          >
            <option value="">All Genres</option>
            {genres.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={handleSortChange}
            aria-label="Sort books"
            className="px-3.5 py-2.5 text-sm font-medium min-w-[150px]"
          >
            <option value="title">Sort: Title (A-Z)</option>
            <option value="author">Sort: Author (A-Z)</option>
          </select>
        </div>
      </div>

      <BookGrid
        books={books}
        loading={loading}
        error={error}
        onResetFilters={handleResetFilters}
      />

      {!loading && !error && totalCount > 0 && (
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-gray-200 dark:border-gray-800">
          <p className="text-sm font-medium text-charcoal-muted dark:text-gray-300">
            Showing <span className="font-bold text-charcoal dark:text-linen">{startItem}-{endItem}</span> of{' '}
            <span className="font-bold text-charcoal dark:text-linen">{totalCount}</span>
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setPage((p) => Math.max(1, p - 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              disabled={page <= 1}
              aria-label="Previous page"
              className="inline-flex items-center gap-1 px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-charcoal text-sm font-semibold text-charcoal dark:text-linen disabled:opacity-40 disabled:cursor-not-allowed hover:bg-linen dark:hover:bg-gray-800 transition"
            >
              <ChevronLeftIcon className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <span className="px-3 py-2 text-xs font-semibold text-charcoal-muted dark:text-gray-400">
              Page {page} of {totalPages}
            </span>

            <button
              type="button"
              onClick={() => {
                setPage((p) => Math.min(totalPages, p + 1));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              disabled={page >= totalPages}
              aria-label="Next page"
              className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-sage text-white text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-sage-hover transition"
            >
              <span>Next</span>
              <ChevronRightIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}