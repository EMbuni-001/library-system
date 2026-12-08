
import React from 'react';
import { NavLink } from 'react-router-dom';

export default function AdminNav() {
  const tabClass = ({ isActive }) =>
    `px-4 py-2 rounded-xl text-sm font-semibold transition ${
      isActive
        ? 'bg-sage text-white'
        : 'bg-linen dark:bg-charcoal text-charcoal dark:text-linen border border-gray-200 dark:border-gray-700 hover:bg-sage/10'
    }`;

  return (
    <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-gray-200 dark:border-gray-700">
      <NavLink to="/admin/books" className={tabClass}>
        Manage Books
      </NavLink>
      <NavLink to="/admin/borrow-requests" className={tabClass}>
        Borrow Requests
      </NavLink>
      <NavLink to="/admin/bookings" className={tabClass}>
        Space Bookings
      </NavLink>
    </div>
  );
}