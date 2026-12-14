
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';

const ThemeContext = createContext();

const DEFAULT_BG_PRESET = 'linen';
const DARK_MODE_STORAGE_KEY = 'lms_dark_mode';

function getThemeStorageKey(user) {
  if (!user) return null;
  if (user.id !== undefined && user.id !== null && String(user.id) !== '') {
    return `lms_theme_user_${String(user.id)}`;
  }
  if (user.email && String(user.email).trim() !== '') {
    return `lms_theme_user_${String(user.email).trim().toLowerCase()}`;
  }
  return null;
}

function loadInitialDarkMode() {
  try {
    const saved = localStorage.getItem(DARK_MODE_STORAGE_KEY);
    return saved ? JSON.parse(saved) : false;
  } catch {
    return false;
  }
}

function loadBgPresetForUser(user) {
  const key = getThemeStorageKey(user);
  if (!key) {
    return DEFAULT_BG_PRESET;
  }

  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      return DEFAULT_BG_PRESET;
    }
    const parsed = JSON.parse(raw);
    return typeof parsed?.bgPreset === 'string' && parsed.bgPreset
      ? parsed.bgPreset
      : DEFAULT_BG_PRESET;
  } catch {
    return DEFAULT_BG_PRESET;
  }
}

export function ThemeProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const storageKey = getThemeStorageKey(user);
  const canChangeTheme = Boolean(isAuthenticated && storageKey);

  const [darkMode, setDarkMode] = useState(() => loadInitialDarkMode());
  const [bgPreset, setBgPresetState] = useState(() =>
    loadBgPresetForUser(isAuthenticated ? user : null)
  );

  // Reset theme preset to Linen when signed out, or load the signed-in user's saved preset
  useEffect(() => {
    setBgPresetState(loadBgPresetForUser(canChangeTheme ? user : null));
  }, [canChangeTheme, storageKey, user]);

  // Always apply and persist Dark / Light mode
  useEffect(() => {
    try {
      localStorage.setItem(DARK_MODE_STORAGE_KEY, JSON.stringify(darkMode));
    } catch {
      // Ignore storage write errors
    }

    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  // Apply theme preset attributes and persist per logged-in user
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-bg-preset', bgPreset);
    root.setAttribute('data-theme', bgPreset);

    if (canChangeTheme && storageKey) {
      try {
        localStorage.setItem(storageKey, JSON.stringify({ bgPreset }));
      } catch {
        // Ignore storage write errors
      }
    }
  }, [bgPreset, canChangeTheme, storageKey]);

  const toggleDarkMode = () => {
    setDarkMode((prev) => !prev);
  };

  const setBgPreset = (nextPreset) => {
    if (!canChangeTheme) return;
    const resolved =
      typeof nextPreset === 'function' ? nextPreset(bgPreset) : nextPreset;
    if (!resolved) return;
    setBgPresetState(resolved);
  };

  return (
    <ThemeContext.Provider
      value={{
        darkMode,
        toggleDarkMode,
        bgPreset,
        setBgPreset,
        canChangeTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);