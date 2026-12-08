
import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('lms_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [token, setToken] = useState(() => localStorage.getItem('lms_token') || null);

  const login = (accessToken, userData) => {
    localStorage.setItem('lms_token', accessToken);
    localStorage.setItem('lms_user', JSON.stringify(userData));
    setToken(accessToken);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('lms_token');
    localStorage.removeItem('lms_user');
    setToken(null);
    setUser(null);
  };

  // Check token expiration client-side & listen for 401 interceptor events
  useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener('lms:unauthorized', handleUnauthorized);

    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        if (payload.exp && payload.exp * 1000 < Date.now()) {
          logout();
        }
      } catch {
        logout();
      }
    }

    return () => window.removeEventListener('lms:unauthorized', handleUnauthorized);
  }, [token]);

  const refreshProfile = async () => {
    if (!token) return;
    try {
      const res = await api.get('/users/profile');
      if (res.data) {
        const updated = { ...user, ...res.data };
        setUser(updated);
        localStorage.setItem('lms_user', JSON.stringify(updated));
      }
    } catch {
      // Handled by axios interceptor if 401
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: !!token, login, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);