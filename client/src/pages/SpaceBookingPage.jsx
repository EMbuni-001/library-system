
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import SkeletonLoader from '../components/SkeletonLoader';
import { CalendarIcon } from '../components/Icons';

export default function SpaceBookingPage() {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [spaces, setSpaces] = useState([]);
  const [loadingSpaces, setLoadingSpaces] = useState(true);
  const [spacesError, setSpacesError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [conflictError, setConflictError] = useState('');

  const [form, setForm] = useState({
    spaceId: '',
    date: '',
    startTime: '09:00',
    endTime: '11:00',
  });

  useEffect(() => {
    let mounted = true;
    setLoadingSpaces(true);
    setSpacesError('');

    api
      .get('/spaces')
      .then((res) => {
        if (!mounted) return;
        const payload = res.data;
        const list = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.spaces)
          ? payload.spaces
          : Array.isArray(payload?.items)
          ? payload.items
          : Array.isArray(payload?.data)
          ? payload.data
          : [];
        setSpaces(list);
      })
      .catch((err) => {
        if (!mounted) return;
        setSpaces([]);
        const msg =
          err.response?.data?.message ||
          `Unable to load study spaces (${err.response?.status || 'network error'}).`;
        setSpacesError(Array.isArray(msg) ? msg.join(', ') : msg);
      })
      .finally(() => {
        if (mounted) setLoadingSpaces(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const handleChange = (e) => {
    setConflictError('');
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setConflictError('');

    if (!isAuthenticated) {
      showToast('Please log in to reserve a study space.', 'info');
      navigate('/login', { state: { from: { pathname: '/spaces' } } });
      return;
    }

    if (!form.spaceId || !form.date || !form.startTime || !form.endTime) {
      setConflictError('Please fill in all booking fields.');
      return;
    }

    if (form.endTime <= form.startTime) {
      setConflictError('End time must be later than start time.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/bookings', {
        spaceId: Number(form.spaceId),
        date: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
      });

      showToast('Study space booked successfully!', 'success');
      navigate('/my-activity');
    } catch (err) {
      const status = err.response?.status;
      const msg =
        err.response?.data?.message ||
        'This study space is already booked during your selected time slot.';
      const formatted = Array.isArray(msg) ? msg.join(', ') : msg;

      if (status === 409) {
        setConflictError(`Time Slot Conflict: ${formatted}`);
      } else {
        setConflictError(formatted);
      }
      showToast(formatted, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-charcoal dark:text-linen">Reserve a Study Space</h1>
        <p className="text-sm text-charcoal-muted dark:text-gray-300">
          Select a quiet study room or collaborative pod and choose your preferred time window
        </p>
      </div>

      {/* Available Rooms Overview */}
      {loadingSpaces ? (
        <SkeletonLoader count={3} />
      ) : spacesError ? (
        <div
          role="alert"
          className="p-4 rounded-xl bg-terracotta/15 border border-terracotta text-terracotta text-sm font-semibold"
        >
          {spacesError}
        </div>
      ) : spaces.length === 0 ? (
        <div className="p-5 rounded-2xl bg-linen dark:bg-charcoal border border-gray-200 dark:border-gray-700 text-sm text-charcoal-muted dark:text-gray-300">
          No study spaces found in the database. Run database seeding in <code className="font-mono">api/</code> to populate study spaces.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {spaces.map((space) => (
            <div
              key={space.id}
              onClick={() => {
                setConflictError('');
                setForm((prev) => ({ ...prev, spaceId: String(space.id) }));
              }}
              className={`cursor-pointer rounded-2xl p-5 border transition-all ${
                String(form.spaceId) === String(space.id)
                  ? 'bg-sage/10 border-sage ring-2 ring-sage/30'
                  : 'bg-linen dark:bg-charcoal border-gray-200 dark:border-gray-700 hover:-translate-y-0.5 hover:shadow-md'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-charcoal dark:text-linen">{space.name}</span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sage/15 text-sage dark:text-sage-light">
                  {space.capacity} Seats
                </span>
              </div>
              <p className="text-xs text-charcoal-muted dark:text-gray-300">
                {space.description || 'Equipped with power outlets, whiteboard, and high-speed Wi-Fi.'}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Controlled Booking Form */}
      <div className="rounded-2xl bg-linen dark:bg-charcoal border border-gray-200 dark:border-gray-700 p-6 sm:p-8 shadow-sm max-w-2xl">
        <div className="flex items-center gap-2 mb-5">
          <CalendarIcon className="w-5 h-5 text-sage dark:text-sage-light" />
          <h2 className="text-xl font-bold text-charcoal dark:text-linen">Booking Details</h2>
        </div>

        {conflictError && (
          <div
            role="alert"
            className="mb-5 p-4 rounded-xl bg-terracotta/15 border border-terracotta text-terracotta text-sm font-semibold"
          >
            {conflictError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="space-select" className="block text-sm font-medium text-charcoal dark:text-linen mb-1.5">
              Study Space
            </label>
            <select
              id="space-select"
              name="spaceId"
              value={form.spaceId}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 text-sm"
            >
              <option value="">-- Select a study space --</option>
              {spaces.map((space) => (
                <option key={space.id} value={space.id}>
                  {space.name} ({space.capacity} seats)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="booking-date" className="block text-sm font-medium text-charcoal dark:text-linen mb-1.5">
              Date
            </label>
            <input
              id="booking-date"
              type="date"
              name="date"
              min={todayStr}
              value={form.date}
              onChange={handleChange}
              required
              className="w-full px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="booking-start" className="block text-sm font-medium text-charcoal dark:text-linen mb-1.5">
                Start Time
              </label>
              <input
                id="booking-start"
                type="time"
                name="startTime"
                value={form.startTime}
                onChange={handleChange}
                required
                className="w-full px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label htmlFor="booking-end" className="block text-sm font-medium text-charcoal dark:text-linen mb-1.5">
                End Time
              </label>
              <input
                id="booking-end"
                type="time"
                name="endTime"
                value={form.endTime}
                onChange={handleChange}
                required
                className="w-full px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          {!isAuthenticated ? (
            <div className="pt-2">
              <Link
                to="/login"
                className="inline-block w-full text-center py-3 rounded-xl bg-sage hover:bg-sage-hover text-white text-sm font-semibold transition"
              >
                Log In to Reserve Space
              </Link>
            </div>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-sage hover:bg-sage-hover text-white text-sm font-semibold shadow-sm disabled:opacity-50 transition"
            >
              {submitting ? 'Checking availability...' : 'Confirm Reservation'}
            </button>
          )}
        </form>
      </div>
    </div>
  );
}