
import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { BookOpenIcon, EyeIcon, EyeSlashIcon } from '../components/Icons';

function parseJwtPayload(token) {
  try {
    const base64 = token.split('.')[1];
    if (!base64) return {};
    return JSON.parse(atob(base64));
  } catch {
    return {};
  }
}

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const from = location.state?.from?.pathname || '/catalog';

  useEffect(() => {
    if (searchParams.get('expired') === 'true') {
      showToast('Your session expired. Please log in again.', 'info');
    }
  }, [searchParams, showToast]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  const handleChange = (e) => {
    setErrorMsg('');
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      const res = await api.post('/auth/login', {
        email: formData.email.trim(),
        password: formData.password,
      });

      const token =
        res.data?.accessToken || res.data?.access_token || res.data?.token;
      if (!token) {
        throw new Error('Authentication token missing from server response.');
      }

      const payload = parseJwtPayload(token);
      const resolvedRole = String(
        res.data?.user?.role || payload?.role || 'PATRON'
      ).toUpperCase();

      const userData = {
        id: res.data?.user?.id || payload?.sub,
        email: res.data?.user?.email || payload?.email || formData.email.trim(),
        name:
          res.data?.user?.name ||
          payload?.name ||
          formData.email.split('@')[0],
        role: resolvedRole,
      };

      login(token, userData);
      const roleLabel = resolvedRole === 'LIBRARIAN' ? 'Librarian' : 'Patron';
      showToast(`Signed in as ${roleLabel} (${userData.name}).`, 'success');
      navigate(from, { replace: true });
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.message ||
        'Invalid email or password. Please try again.';
      const formatted = Array.isArray(msg) ? msg.join(', ') : msg;
      setErrorMsg(formatted);
      showToast(formatted, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-linen dark:bg-charcoal border border-gray-200 dark:border-gray-700 p-8 shadow-md space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-sage text-white flex items-center justify-center mx-auto shadow-sm">
            <BookOpenIcon className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-charcoal dark:text-linen">Sign In</h1>
          <p className="text-sm text-charcoal-muted dark:text-gray-300">
            Access your reading list, borrow requests, and study space reservations
          </p>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-3.5 rounded-xl bg-terracotta/15 border border-terracotta text-terracotta text-sm font-medium"
          >
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-sm font-medium text-charcoal dark:text-linen mb-1.5">
              Email Address
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="patron@library.org"
              className="w-full px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-medium text-charcoal dark:text-linen mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className="w-full pl-3.5 pr-11 py-2.5 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-muted hover:text-charcoal dark:text-gray-400 dark:hover:text-white focus:outline-none"
              >
                {showPassword ? <EyeSlashIcon className="w-5 h-5" /> : <EyeIcon className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-sage hover:bg-sage-hover text-white text-sm font-semibold shadow-sm disabled:opacity-50 transition"
          >
            {submitting ? 'Signing in...' : 'Log In'}
          </button>
        </form>

        <p className="text-center text-sm text-charcoal-muted dark:text-gray-300">
          Do not have an account?{' '}
          <Link to="/register" className="font-semibold text-sage dark:text-sage-light underline">
            Create one now
          </Link>
        </p>
      </div>
    </div>
  );
}