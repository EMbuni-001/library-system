
import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useReadingList } from '../context/ReadingListContext';
import { useTheme } from '../context/ThemeContext';
import UserDropdown from './UserDropdown';
import {
  BookOpenIcon,
  BookmarkIcon,
  Bars3Icon,
  XMarkIcon,
  SunIcon,
  MoonIcon,
} from './Icons';

export default function Navbar() {
  const { isAuthenticated, user } = useAuth();
  const { readingList } = useReadingList();
  const { darkMode, toggleDarkMode } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const normalizedRole = String(user?.role || '').toUpperCase();
  const isLibrarian = normalizedRole === 'LIBRARIAN';
  const showUserMenu = Boolean(isAuthenticated || user);

  const navLinkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition ${
      isActive
        ? 'bg-white/20 text-white'
        : 'text-linen/90 hover:bg-white/10 hover:text-white'
    }`;

  return (
    <nav
      aria-label="Main navigation"
      className="sticky top-0 z-40 bg-sage text-white shadow-md"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand Logo -> Landing Page */}
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 font-bold text-lg tracking-tight text-white focus:outline-none focus:ring-2 focus:ring-white/60 rounded-lg"
          >
            <img
              src="/favicon.png"
              alt="Library Management logo"
              className="w-7 h-7 rounded-full object-cover bg-linen"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <BookOpenIcon className="w-6 h-6 text-linen" />
            <span>Library Management</span>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-2">
            <NavLink to="/catalog" className={navLinkClass}>
              Catalog
            </NavLink>
            <NavLink to="/spaces" className={navLinkClass}>
              Study Spaces
            </NavLink>
            <NavLink to="/reading-list" className={navLinkClass}>
              <span className="inline-flex items-center gap-1.5">
                <BookmarkIcon className="w-4 h-4" />
                <span>Reading List</span>
                <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-linen text-sage">
                  {readingList.length}
                </span>
              </span>
            </NavLink>

            {showUserMenu && isLibrarian && (
              <NavLink to="/admin/books" className={navLinkClass}>
                Admin Dashboard
              </NavLink>
            )}
          </div>

          {/* Right Side: Always-Available Light/Dark Toggle + Role Badge + User Menu/Auth */}
          <div className="hidden md:flex items-center gap-3">
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label="Toggle dark or light mode"
              title={darkMode ? 'Switch to Light mode' : 'Switch to Dark mode'}
              className="p-2 rounded-lg text-linen hover:bg-white/10 transition focus:outline-none focus:ring-2 focus:ring-white/60"
            >
              {darkMode ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
            </button>

            {showUserMenu ? (
              <>
                <span
                  data-testid="role-badge"
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide uppercase ${
                    isLibrarian
                      ? 'bg-terracotta text-white'
                      : 'bg-white/20 text-linen'
                  }`}
                >
                  {isLibrarian ? 'Librarian' : 'Patron'}
                </span>
                <UserDropdown />
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3.5 py-2 rounded-xl text-sm font-medium text-white hover:bg-white/10 transition"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-linen text-sage hover:bg-white transition shadow-sm"
                >
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile Light/Dark Toggle + User Dropdown + Hamburger */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label="Toggle dark or light mode"
              title={darkMode ? 'Switch to Light mode' : 'Switch to Dark mode'}
              className="p-2 rounded-lg text-linen hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-white"
            >
              {darkMode ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
            </button>
            {showUserMenu && <UserDropdown />}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
              className="p-2 rounded-lg text-white hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-white"
            >
              {mobileOpen ? <XMarkIcon className="w-6 h-6" /> : <Bars3Icon className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Collapsible Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden px-4 pt-2 pb-4 space-y-1.5 bg-sage-hover border-t border-white/15">
          {showUserMenu && (
            <div className="px-3 py-2 flex items-center justify-between">
              <span className="text-xs text-linen/80">
                Signed in as {user?.name || user?.email || 'Account'}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase ${
                  isLibrarian ? 'bg-terracotta text-white' : 'bg-white/20 text-linen'
                }`}
              >
                {isLibrarian ? 'Librarian' : 'Patron'}
              </span>
            </div>
          )}

          <NavLink
            to="/catalog"
            onClick={() => setMobileOpen(false)}
            className={`block ${navLinkClass({ isActive: false })}`}
          >
            Catalog
          </NavLink>
          <NavLink
            to="/spaces"
            onClick={() => setMobileOpen(false)}
            className={`block ${navLinkClass({ isActive: false })}`}
          >
            Study Spaces
          </NavLink>
          <NavLink
            to="/reading-list"
            onClick={() => setMobileOpen(false)}
            className={`block ${navLinkClass({ isActive: false })}`}
          >
            Reading List ({readingList.length})
          </NavLink>

          {showUserMenu && isLibrarian && (
            <NavLink
              to="/admin/books"
              onClick={() => setMobileOpen(false)}
              className={`block ${navLinkClass({ isActive: false })}`}
            >
              Admin Dashboard
            </NavLink>
          )}

          {!showUserMenu && (
            <div className="pt-2 flex items-center gap-2 border-t border-white/15">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2 rounded-xl border border-white/30 text-sm font-medium"
              >
                Log In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2 rounded-xl bg-linen text-sage text-sm font-semibold"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}