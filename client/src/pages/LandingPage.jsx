
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import SkeletonLoader from '../components/SkeletonLoader';
import { BookOpenIcon, BookmarkIcon, ChevronLeftIcon, ChevronRightIcon } from '../components/Icons';

function getCurrentUserFromStorage() {
  try {
    const raw = localStorage.getItem('lms_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function getRecentlyViewedStorageKey(user) {
  const activeUser = user !== undefined ? user : getCurrentUserFromStorage();
  if (
    activeUser &&
    activeUser.id !== undefined &&
    activeUser.id !== null &&
    String(activeUser.id) !== ''
  ) {
    return `lms_recently_viewed_user_${String(activeUser.id)}`;
  }
  return 'lms_recently_viewed_guest';
}

export function recordRecentlyViewed(book, user) {
  if (!book || !book.id) return;
  const storageKey = getRecentlyViewedStorageKey(user);

  try {
    const raw = localStorage.getItem(storageKey);
    const parsed = raw ? JSON.parse(raw) : [];
    const existing = Array.isArray(parsed) ? parsed : [];
    const filtered = existing.filter((item) => Number(item.id) !== Number(book.id));
    const updated = [
      {
        id: book.id,
        title: book.title,
        author: book.author,
        coverImage: book.coverImage || '',
        genreName: book.genre?.name || book.genreName || 'General',
      },
      ...filtered,
    ].slice(0, 6);
    localStorage.setItem(storageKey, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
}

export default function LandingPage() {
  const { user } = useAuth();
  const [recentBooks, setRecentBooks] = useState([]);
  const [trendingBooks, setTrendingBooks] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loadingTrending, setLoadingTrending] = useState(true);
  const [loadingArrivals, setLoadingArrivals] = useState(true);
  const [pausedCarousel, setPausedCarousel] = useState(false);

  const carouselRef = useRef(null);
  const recentStorageKey = getRecentlyViewedStorageKey(user);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(recentStorageKey) || '[]');
      setRecentBooks(Array.isArray(saved) ? saved : []);
    } catch {
      setRecentBooks([]);
    }
  }, [recentStorageKey]);

  useEffect(() => {
    let mounted = true;

    async function loadSections() {
      try {
        const trendingRes = await api.get('/books/trending');
        if (mounted) {
          const list = Array.isArray(trendingRes.data) ? trendingRes.data.slice(0, 5) : [];
          setTrendingBooks(list);
        }
      } catch {
        if (mounted) setTrendingBooks([]);
      } finally {
        if (mounted) setLoadingTrending(false);
      }

      try {
        const arrivalsRes = await api.get('/books/new-arrivals');
        if (mounted) {
          setNewArrivals(Array.isArray(arrivalsRes.data) ? arrivalsRes.data : []);
        }
      } catch {
        if (mounted) setNewArrivals([]);
      } finally {
        if (mounted) setLoadingArrivals(false);
      }
    }

    loadSections();
    return () => {
      mounted = false;
    };
  }, []);

  // Smooth auto-scrolling carousel for Trending This Week
  useEffect(() => {
    if (pausedCarousel || trendingBooks.length <= 1) return;

    const interval = setInterval(() => {
      const container = carouselRef.current;
      if (!container) return;
      const step = 320;
      if (container.scrollLeft + container.clientWidth >= container.scrollWidth - 8) {
        container.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        container.scrollBy({ left: step, behavior: 'smooth' });
      }
    }, 3600);

    return () => clearInterval(interval);
  }, [pausedCarousel, trendingBooks.length]);

  const scrollCarousel = (direction) => {
    const container = carouselRef.current;
    if (!container) return;
    const offset = direction === 'left' ? -340 : 340;
    container.scrollBy({ left: offset, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-14">
      {/* Split Hero Banner */}
      <section
        aria-label="Welcome banner"
        className="animate-fade-in-up relative rounded-2xl overflow-hidden shadow-lg border border-gray-200 dark:border-gray-700 grid grid-cols-1 lg:grid-cols-12 min-h-[400px] bg-charcoal"
      >
        {/* Left Blended Descriptive Panel */}
        <div className="lg:col-span-6 relative z-10 flex flex-col justify-center p-8 sm:p-12 bg-gradient-to-r from-[#1D2B25] via-[#263830] to-[#263830]/95 lg:to-transparent text-linen">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-sage-light mb-3">
            <BookOpenIcon className="w-4 h-4" />
            <span>Digital &amp; Campus Collection</span>
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight mb-4">
            Welcome to Library Management
          </h1>
          <p className="text-base sm:text-lg text-linen/90 max-w-xl mb-8 leading-relaxed">
            Browse our catalog, manage your reading list and reserve a study space, all in one place.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/catalog"
              className="px-6 py-3 rounded-xl bg-sage hover:bg-sage-hover text-white font-semibold shadow-md transition-all hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-white"
            >
              Browse Catalog
            </Link>
            <Link
              to="/reading-list"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-linen hover:bg-white text-charcoal font-semibold shadow-md transition-all hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-sage"
            >
              <BookmarkIcon className="w-4 h-4 text-sage" />
              <span>My Reading List</span>
            </Link>
          </div>
        </div>

        {/* Right Library Image Half */}
        <div className="lg:col-span-6 relative min-h-[240px] lg:min-h-full">
          <img
            src="/images/hero-library.jpg"
            alt="Curved library shelves filled with books"
            className="w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="hidden lg:block absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#263830] to-transparent"
          />
        </div>
      </section>

      {/* Dynamic "Pick up where you left off" Section */}
      {recentBooks.length > 0 && (
        <section
          aria-labelledby="recent-heading"
          className="animate-fade-in-up rounded-2xl bg-linen dark:bg-charcoal p-6 sm:p-8 border border-gray-200 dark:border-gray-700 shadow-sm"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 id="recent-heading" className="text-xl sm:text-2xl font-bold text-charcoal dark:text-linen">
                Pick up where you left off
              </h2>
              <p className="text-sm text-charcoal-muted dark:text-gray-300">
                Books you recently explored
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentBooks.map((book) => (
              <Link
                key={book.id}
                to={`/books/${book.id}`}
                className="group flex items-center gap-4 p-3.5 rounded-xl bg-white dark:bg-charcoal-slate border border-gray-200 dark:border-gray-700 hover:-translate-y-0.5 hover:shadow-md transition-all"
              >
                <div className="w-14 h-20 rounded-lg bg-sage-tint dark:bg-gray-800 flex-shrink-0 overflow-hidden flex items-center justify-center">
                  {book.coverImage ? (
                    <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" />
                  ) : (
                    <BookOpenIcon className="w-6 h-6 text-sage dark:text-sage-light" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-sage dark:text-sage-light">
                    {book.genreName}
                  </span>
                  <h3 className="font-semibold text-charcoal dark:text-linen truncate group-hover:underline">
                    {book.title}
                  </h3>
                  <p className="text-xs text-charcoal-muted dark:text-gray-400 truncate">
                    by {book.author}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Dynamic "Trending This Week" Carousel */}
      <section
        aria-labelledby="trending-heading"
        onMouseEnter={() => setPausedCarousel(true)}
        onMouseLeave={() => setPausedCarousel(false)}
        className="animate-fade-in-up space-y-5"
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 id="trending-heading" className="text-2xl font-bold text-charcoal dark:text-linen">
              Trending This Week
            </h2>
            <p className="text-sm text-charcoal-muted dark:text-gray-300">
              Top 5 most borrowed titles across our library
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollCarousel('left')}
              aria-label="Scroll trending books left"
              className="p-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-charcoal text-charcoal dark:text-linen hover:bg-linen dark:hover:bg-gray-800 transition"
            >
              <ChevronLeftIcon className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel('right')}
              aria-label="Scroll trending books right"
              className="p-2 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-charcoal text-charcoal dark:text-linen hover:bg-linen dark:hover:bg-gray-800 transition"
            >
              <ChevronRightIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        {loadingTrending ? (
          <SkeletonLoader count={3} />
        ) : trendingBooks.length === 0 ? (
          <div className="p-8 rounded-2xl bg-linen dark:bg-charcoal border border-gray-200 dark:border-gray-700 text-center">
            <p className="text-sm text-charcoal-muted dark:text-gray-300">
              Trending titles will appear as patrons borrow books this week.
            </p>
          </div>
        ) : (
          <div
            ref={carouselRef}
            className="flex gap-5 overflow-x-auto pb-3 snap-x snap-mandatory scroll-smooth"
          >
            {trendingBooks.map((book, index) => (
              <article
                key={book.id}
                className="snap-start flex-shrink-0 w-72 sm:w-80 rounded-2xl bg-linen dark:bg-charcoal border border-gray-200 dark:border-gray-700 p-5 flex flex-col justify-between shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-sage/15 text-sage dark:text-sage-light">
                      {book.genre?.name || 'Catalog'}
                    </span>
                    <span className="text-xs font-bold text-terracotta">
                      #{index + 1} Trending
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-charcoal dark:text-linen mb-1 line-clamp-2">
                    {book.title}
                  </h3>
                  <p className="text-sm text-charcoal-muted dark:text-gray-300 mb-5">
                    by {book.author}
                  </p>
                </div>

                <Link
                  to={`/books/${book.id}`}
                  className="inline-flex items-center justify-center w-full py-2.5 px-4 rounded-xl bg-sage hover:bg-sage-hover text-white text-sm font-semibold transition"
                >
                  View Details
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Static Grid "New Arrivals" */}
      <section aria-labelledby="arrivals-heading" className="animate-fade-in-up space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 id="arrivals-heading" className="text-2xl font-bold text-charcoal dark:text-linen">
              New Arrivals
            </h2>
            <p className="text-sm text-charcoal-muted dark:text-gray-300">
              Latest additions recently added to the library shelves
            </p>
          </div>
          <Link
            to="/catalog"
            className="text-sm font-semibold text-sage dark:text-sage-light hover:underline"
          >
            View full catalog
          </Link>
        </div>

        {loadingArrivals ? (
          <SkeletonLoader count={6} />
        ) : newArrivals.length === 0 ? (
          <div className="p-8 rounded-2xl bg-linen dark:bg-charcoal border border-gray-200 dark:border-gray-700 text-center">
            <p className="text-sm text-charcoal-muted dark:text-gray-300">
              No new arrivals listed at the moment.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {newArrivals.map((book) => (
              <div
                key={book.id}
                className="rounded-2xl bg-linen dark:bg-charcoal border border-gray-200 dark:border-gray-700 p-5 flex flex-col justify-between shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all"
              >
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-sage/15 text-sage dark:text-sage-light mb-3">
                    {book.genre?.name || 'General'}
                  </span>
                  <Link
                    to={`/books/${book.id}`}
                    className="block text-lg font-bold text-charcoal dark:text-linen hover:text-black dark:hover:text-white hover:underline transition mb-1"
                  >
                    {book.title}
                  </Link>
                  <p className="text-sm text-charcoal-muted dark:text-gray-300 mb-4">
                    by {book.author}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-700">
                  <span
                    className={`text-xs font-semibold ${
                      book.availableCopies > 0 ? 'text-sage dark:text-sage-light' : 'text-terracotta'
                    }`}
                  >
                    {book.availableCopies > 0
                      ? `${book.availableCopies} available`
                      : 'Currently unavailable'}
                  </span>
                  <Link
                    to={`/books/${book.id}`}
                    className="text-sm font-semibold text-sage dark:text-sage-light hover:underline"
                  >
                    Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}