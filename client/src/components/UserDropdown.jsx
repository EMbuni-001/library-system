
import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useReadingList } from '../context/ReadingListContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import api from '../api/axios';
import {
  ChevronDownIcon,
  UserCircleIcon,
  BellIcon,
  SunIcon,
  MoonIcon,
  CalendarIcon,
  LogoutIcon,
} from './Icons';

const THEME_PRESETS = [
  { id: 'linen', label: 'Linen', swatch: 'bg-[#F7F7F2]' },
  { id: 'mist', label: 'Mist', swatch: 'bg-[#EEF2F0]' },
  { id: 'sand', label: 'Sand', swatch: 'bg-[#F3EFE6]' },
  { id: 'nature', label: 'Nature', swatch: 'bg-[#E7F0E9]' },
];

export default function UserDropdown() {
  const { user, isAuthenticated, logout } = useAuth();
  const { readingList } = useReadingList();
  const { darkMode, toggleDarkMode, bgPreset, setBgPreset, canChangeTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const [stats, setStats] = useState({
    activeBorrows: 0,
    upcomingBookings: 0,
    amountDue: 0,
  });

  const dropdownRef = useRef(null);
  const themeControlsEnabled = Boolean(canChangeTheme || isAuthenticated || user);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!open || !user) return;
    let mounted = true;

    async function fetchQuickStats() {
      try {
        const [borrowsRes, bookingsRes] = await Promise.all([
          api.get('/borrow-requests/my').catch(() => ({ data: [] })),
          api.get('/bookings/my').catch(() => ({ data: [] })),
        ]);

        if (!mounted) return;
        const borrows = Array.isArray(borrowsRes.data) ? borrowsRes.data : [];
        const bookings = Array.isArray(bookingsRes.data) ? bookingsRes.data : [];

        const activeBorrows = borrows.filter((b) =>
          ['REQUESTED', 'APPROVED', 'BORROWED', 'OVERDUE'].includes(b.status)
        ).length;

        const amountDue = borrows.reduce(
          (sum, b) => sum + (Number(b.fineAmount) || 0),
          0
        );

        const upcomingBookings = bookings.filter(
          (bk) => bk.status === 'CONFIRMED'
        ).length;

        setStats({ activeBorrows, upcomingBookings, amountDue });
      } catch {
        // Keep safe defaults
      }
    }

    fetchQuickStats();
    return () => {
      mounted = false;
    };
  }, [open, user]);

  const handleSignOut = () => {
    setOpen(false);
    try {
      if (typeof logout === 'function') {
        logout();
      }
    } finally {
      [
        'token',
        'accessToken',
        'access_token',
        'user',
        'lms_token',
        'lms_user',
      ].forEach((key) => {
        try {
          localStorage.removeItem(key);
          sessionStorage.removeItem(key);
        } catch {
          // Ignore storage restrictions
        }
      });
      showToast('You have been signed out.', 'info');
      navigate('/login', { replace: true });
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label="Open user menu"
        className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition focus:outline-none focus:ring-2 focus:ring-white/60"
      >
        <UserCircleIcon className="w-6 h-6" />
        <span className="text-sm font-medium max-w-[110px] truncate">
          {user?.name || 'Account'}
        </span>
        <ChevronDownIcon
          className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-80 max-h-[calc(100vh-5.5rem)] overflow-y-auto rounded-2xl bg-white dark:bg-charcoal shadow-xl border border-gray-200 dark:border-gray-700 text-charcoal dark:text-linen z-50 divide-y divide-gray-200 dark:divide-gray-700"
        >
          {/* Section 1: Quick Stats */}
          <div className="p-4 bg-linen/70 dark:bg-charcoal-slate/60">
            <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-muted dark:text-gray-400 mb-2.5">
              Quick Stats
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2 rounded-lg bg-white dark:bg-charcoal border border-gray-200 dark:border-gray-700">
                <span className="text-charcoal-muted dark:text-gray-400 block">
                  Reading List
                </span>
                <span className="text-base font-bold text-sage dark:text-sage-light">
                  {readingList.length}
                </span>
              </div>
              <div className="p-2 rounded-lg bg-white dark:bg-charcoal border border-gray-200 dark:border-gray-700">
                <span className="text-charcoal-muted dark:text-gray-400 block">
                  Active Borrows
                </span>
                <span className="text-base font-bold">{stats.activeBorrows}</span>
              </div>
              <div className="p-2 rounded-lg bg-white dark:bg-charcoal border border-gray-200 dark:border-gray-700">
                <span className="text-charcoal-muted dark:text-gray-400 block">
                  Upcoming Bookings
                </span>
                <span className="text-base font-bold">
                  {stats.upcomingBookings}
                </span>
              </div>
              <div className="p-2 rounded-lg bg-white dark:bg-charcoal border border-gray-200 dark:border-gray-700">
                <span className="text-charcoal-muted dark:text-gray-400 block">
                  Amount Due
                </span>
                <span
                  className={`text-base font-bold ${
                    stats.amountDue > 0 ? 'text-terracotta' : ''
                  }`}
                >
                  KSh {stats.amountDue.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Section 2: Borrowed Books & Booked Spaces */}
          <div className="p-2">
            <Link
              to="/my-activity"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium hover:bg-linen dark:hover:bg-gray-800 transition"
            >
              <CalendarIcon className="w-4 h-4 text-sage dark:text-sage-light" />
              <span>Borrowed Books &amp; Booked Spaces</span>
            </Link>
          </div>

          {/* Section 3: Appearances (Linen, Mist, Sand, Nature + Dark/Light Mode) */}
          <div className="p-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-muted dark:text-gray-400">
              Appearances
            </p>

            <div>
              <span className="text-xs text-charcoal-muted dark:text-gray-300 block mb-1.5">
                Themes
              </span>
              <div className="grid grid-cols-2 gap-2">
                {THEME_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    disabled={!themeControlsEnabled}
                    onClick={() => setBgPreset(preset.id)}
                    className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs font-medium transition disabled:opacity-50 disabled:cursor-not-allowed ${
                      bgPreset === preset.id
                        ? 'border-sage ring-1 ring-sage bg-sage-tint/40 dark:bg-gray-800'
                        : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
                    <span
                      className={`w-3.5 h-3.5 rounded-full border border-gray-300 flex-shrink-0 ${preset.swatch}`}
                    />
                    <span>{preset.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-charcoal-muted dark:text-gray-300">
                Dark / Light Mode
              </span>
              <button
                type="button"
                disabled={!themeControlsEnabled}
                onClick={toggleDarkMode}
                aria-label="Toggle dark or light mode"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-xs font-medium hover:bg-linen dark:hover:bg-gray-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {darkMode ? (
                  <>
                    <SunIcon className="w-4 h-4 text-amber-400" />
                    <span>Light</span>
                  </>
                ) : (
                  <>
                    <MoonIcon className="w-4 h-4 text-sage" />
                    <span>Dark</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Section 4: Settings (Distinct Icons for Accounts & Notifications) */}
          <div className="p-3 space-y-1">
            <p className="px-2 text-xs font-semibold uppercase tracking-wider text-charcoal-muted dark:text-gray-400 mb-1">
              Settings
            </p>
            <Link
              to="/settings#accounts"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-sm hover:bg-linen dark:hover:bg-gray-800 transition"
            >
              <UserCircleIcon className="w-4 h-4 text-sage dark:text-sage-light" />
              <span>Accounts</span>
            </Link>
            <Link
              to="/settings#notifications"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-sm hover:bg-linen dark:hover:bg-gray-800 transition"
            >
              <BellIcon className="w-4 h-4 text-sage dark:text-sage-light" />
              <span>Notifications</span>
            </Link>
          </div>

          {/* Section 5: Sign Out */}
          <div className="p-2">
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-terracotta hover:bg-terracotta/10 transition"
            >
              <LogoutIcon className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}