
import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpenIcon } from './Icons';

export default function Footer() {
  return (
    <footer className="bg-charcoal text-linen border-t border-gray-800 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-bold text-lg text-white">
              <BookOpenIcon className="w-6 h-6 text-sage-light" />
              <span>Library Management</span>
            </div>
            <p className="text-sm text-gray-300 leading-relaxed">
              Supporting quality education through accessible book borrowing, curated reading lists, and calm collaborative study spaces.
            </p>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Quick Navigation
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/catalog" className="hover:text-sage-light transition">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/spaces" className="hover:text-sage-light transition">
                  Study Spaces
                </Link>
              </li>
              <li>
                <Link to="/reading-list" className="hover:text-sage-light transition">
                  Reading List
                </Link>
              </li>
              <li>
                <Link to="/my-activity" className="hover:text-sage-light transition">
                  My Activity
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Library Desk &amp; Hours
            </h3>
            <p className="text-sm text-gray-300">Main Campus Library, Block B</p>
            <p className="text-sm text-gray-300">library.desk@example.org • +254 700 123 456</p>
            <p className="text-sm text-gray-300">Mon - Fri: 8:00 AM - 8:00 PM</p>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-400">
          <p>Library Management System • Built for Quality Education (SDG 4)</p>
          <p>All fines and fees denominated in KSh</p>
        </div>
      </div>
    </footer>
  );
}