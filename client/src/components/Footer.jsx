
import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpenIcon } from './Icons';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-charcoal text-charcoal dark:text-linen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 font-semibold text-sage dark:text-sage-light">
          <BookOpenIcon className="w-5 h-5" />
          <span>Library Management</span>
        </Link>

        <p className="text-sm text-charcoal-muted dark:text-gray-300 text-center">
          Need help? Contact the library team at{' '}
          <a
            href="mailto:library@example.com"
            className="font-medium text-sage dark:text-sage-light underline hover:opacity-80"
          >
            library@example.com
          </a>
        </p>
      </div>
    </footer>
  );
}