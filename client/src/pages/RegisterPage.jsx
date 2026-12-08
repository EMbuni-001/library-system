
import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { BookOpenIcon, EyeIcon, EyeSlashIcon } from '../components/Icons';

function evaluatePasswordStrength(password) {
  if (!password) return { score: 0, label: '', color: 'bg-gray-200' };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score: 1, label: 'Weak', color: 'bg-terracotta' };
  if (score === 2) return { score: 2, label: 'Fair', color: 'bg-amber-500' };
  if (score === 3) return { score: 3, label: 'Good', color: 'bg-sage-light' };
  return { score: 4, label: 'Strong', color: 'bg-sage' };
}

export default function RegisterPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const strength = useMemo(
    () => evaluatePasswordStrength(formData.password),
    [formData.password]
  );

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (formData.password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/auth/register', {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });

      const token = res.data.access_token || res.data.token;
      const userData = res.data.user || {
        name: formData.name.trim(),
        email: formData.email.trim(),
        role: 'PATRON',
      };

      if (token) {
        login(token, userData);
        showToast('Account created! Welcome to Library Management.', 'success');
        navigate('/catalog', { replace: true });
      } else {
        showToast('Registration successful! Please sign in.', 'success');
        navigate('/login');
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        'Registration failed. Please verify your details and try again.';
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
          <h1 className="text-2xl font-bold text-charcoal dark:text-linen">Create Account</h1>
          <p className="text-sm text-charcoal-muted dark:text-gray-300">
            Register as a library patron to borrow books and book study rooms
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
            <label htmlFor="register-name" className="block text-sm font-medium text-charcoal dark:text-linen mb-1.5">
              Full Name
            </label>
            <input
              id="register-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              value={formData.name}
              onChange={handleChange}
              placeholder="Jane Doe"
              className="w-full px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="register-email" className="block text-sm font-medium text-charcoal dark:text-linen mb-1.5">
              Email Address
            </label>
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="jane@example.com"
              className="w-full px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="register-password" className="block text-sm font-medium text-charcoal dark:text-linen mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="register-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="At least 8 characters with numbers & symbols"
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

            {/* Live Password Strength Indicator */}
            {formData.password && (
              <div className="mt-2 space-y-1" aria-live="polite">
                <div className="grid grid-cols-4 gap-1.5 h-1.5">
                  {[1, 2, 3, 4].map((level) => (
                    <div
                      key={level}
                      className={`rounded-full transition-colors ${
                        level <= strength.score ? strength.color : 'bg-gray-200 dark:bg-gray-700'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs text-charcoal-muted dark:text-gray-400">
                  Password strength: <span className="font-semibold">{strength.label}</span>
                </p>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-sage hover:bg-sage-hover text-white text-sm font-semibold shadow-sm disabled:opacity-50 transition"
          >
            {submitting ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <p className="text-center text-sm text-charcoal-muted dark:text-gray-300">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-sage dark:text-sage-light underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}