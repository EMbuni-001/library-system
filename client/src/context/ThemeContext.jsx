
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';

const ThemeContext = createContext();

const DEFAULT_THEME = {
  darkMode: false,
  bgPreset: 'linen',
};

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

function loadThemeForUser(user) {
  const key = getThemeStorageKey(user);
  if (!key) {
    return { ...DEFAULT_THEME };
  }

  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      return { ...DEFAULT_THEME };
    }
    const parsed = JSON.parse(raw);
    return {
      darkMode: Boolean(parsed?.darkMode),
      bgPreset:
        typeof parsed?.bgPreset === 'string' && parsed.bgPreset
          ? parsed.bgPreset
          : 'linen',
    };
  } catch {
    return { ...DEFAULT_THEME };
  }
}

export function ThemeProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const storageKey = getThemeStorageKey(user);
  const canChangeTheme = Boolean(isAuthenticated && storageKey);

  const [themeState, setThemeState] = useState(() =>
    loadThemeForUser(isAuthenticated ? user : null)
  );

  // Reset to default Linen when signed out, or restore the signed-in user's saved theme
  useEffect(() => {
    setThemeState(loadThemeForUser(canChangeTheme ? user : null));
  }, [canChangeTheme, storageKey, user]);

  // Apply theme classes/attributes to <html> and persist per logged-in user
  useEffect(() => {
    const root = document.documentElement;
    if (themeState.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    root.setAttribute('data-bg-preset', themeState.bgPreset);
    root.setAttribute('data-theme', themeState.bgPreset);

    if (canChangeTheme && storageKey) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(themeState));
      } catch {
        // Ignore storage write errors
      }
    }
  }, [themeState, canChangeTheme, storageKey]);

  const toggleDarkMode = () => {
    if (!canChangeTheme) return;
    setThemeState((prev) => ({
      ...prev,
      darkMode: !prev.darkMode,
    }));
  };

  const setBgPreset = (nextPreset) => {
    if (!canChangeTheme) return;
    const resolved =
      typeof nextPreset === 'function' ? nextPreset(themeState.bgPreset) : nextPreset;
    if (!resolved) return;
    setThemeState((prev) => ({
      ...prev,
      bgPreset: resolved,
    }));
  };

  return (
    <ThemeContext.Provider
      value={{
        darkMode: themeState.darkMode,
        toggleDarkMode,
        bgPreset: themeState.bgPreset,
        setBgPreset,
        canChangeTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);