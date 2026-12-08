
import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function SettingsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState('accounts');
  const [prefs, setPrefs] = useState(() => {
    try {
      const saved = localStorage.getItem('lms_notification_prefs');
      return saved
        ? JSON.parse(saved)
        : { dueReminders: true, bookingConfirmations: true, newArrivalDigest: false };
    } catch {
      return { dueReminders: true, bookingConfirmations: true, newArrivalDigest: false };
    }
  });

  useEffect(() => {
    if (location.hash === '#notifications') {
      setActiveTab('notifications');
    } else if (location.hash === '#accounts') {
      setActiveTab('accounts');
    }
  }, [location.hash]);

  const handleTogglePref = (key) => {
    setPrefs((prev) => {
      const updated = { ...prev, [key]: !prev[key] };
      localStorage.setItem('lms_notification_prefs', JSON.stringify(updated));
      return updated;
    });
    showToast('Notification preferences updated.', 'success');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-charcoal dark:text-linen">Settings</h1>
        <p className="text-sm text-charcoal-muted dark:text-gray-300">
          Manage your account details and notification preferences
        </p>
      </div>

      {/* Section Tabs */}
      <div className="flex gap-2 border-b border-gray-200 dark:border-gray-700 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('accounts')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
            activeTab === 'accounts'
              ? 'bg-sage text-white'
              : 'text-charcoal-muted dark:text-gray-300 hover:bg-linen dark:hover:bg-charcoal'
          }`}
        >
          Accounts
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('notifications')}
          className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
            activeTab === 'notifications'
              ? 'bg-sage text-white'
              : 'text-charcoal-muted dark:text-gray-300 hover:bg-linen dark:hover:bg-charcoal'
          }`}
        >
          Notifications
        </button>
      </div>

      {activeTab === 'accounts' ? (
        <section
          id="accounts"
          className="rounded-2xl bg-linen dark:bg-charcoal border border-gray-200 dark:border-gray-700 p-6 space-y-4"
        >
          <h2 className="text-lg font-bold text-charcoal dark:text-linen">Account Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="p-4 rounded-xl bg-white dark:bg-charcoal-slate border border-gray-200 dark:border-gray-700">
              <span className="text-xs text-charcoal-muted dark:text-gray-400 block">Full Name</span>
              <span className="font-semibold text-charcoal dark:text-linen">{user?.name || 'Library Member'}</span>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-charcoal-slate border border-gray-200 dark:border-gray-700">
              <span className="text-xs text-charcoal-muted dark:text-gray-400 block">Email Address</span>
              <span className="font-semibold text-charcoal dark:text-linen">{user?.email || 'Not available'}</span>
            </div>
            <div className="p-4 rounded-xl bg-white dark:bg-charcoal-slate border border-gray-200 dark:border-gray-700">
              <span className="text-xs text-charcoal-muted dark:text-gray-400 block">Assigned Role</span>
              <span className="font-semibold text-sage dark:text-sage-light">{user?.role || 'PATRON'}</span>
            </div>
          </div>
        </section>
      ) : (
        <section
          id="notifications"
          className="rounded-2xl bg-linen dark:bg-charcoal border border-gray-200 dark:border-gray-700 p-6 space-y-4"
        >
          <h2 className="text-lg font-bold text-charcoal dark:text-linen">Notification Preferences</h2>
          <div className="space-y-3">
            {[
              {
                key: 'dueReminders',
                title: 'Due Date Reminders',
                desc: 'Receive reminders 24 hours before borrowed books are due to avoid KSh overdue fines.',
              },
              {
                key: 'bookingConfirmations',
                title: 'Study Space Confirmations',
                desc: 'Get instant alerts when your study room reservation is confirmed or updated.',
              },
              {
                key: 'newArrivalDigest',
                title: 'Weekly New Arrivals Digest',
                desc: 'Stay updated when new titles are added to your favorite genres.',
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-start justify-between gap-4 p-4 rounded-xl bg-white dark:bg-charcoal-slate border border-gray-200 dark:border-gray-700 cursor-pointer"
              >
                <div>
                  <span className="block text-sm font-semibold text-charcoal dark:text-linen">
                    {item.title}
                  </span>
                  <span className="block text-xs text-charcoal-muted dark:text-gray-400 mt-0.5">
                    {item.desc}
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={!!prefs[item.key]}
                  onChange={() => handleTogglePref(item.key)}
                  className="mt-1 h-4 w-4 accent-sage"
                />
              </label>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}