
import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [darkMode, setDarkMode] = useState(() => {
    try {
      const saved = localStorage.getItem('lms_dark_mode');
      return saved ? JSON.parse(saved) : false;
    } catch {
      return false;
    }
  });

  const [bgPreset, setBgPreset] = useState(() => {
    try {
      return localStorage.getItem('lms_bg_preset') || 'linen';
    } catch {
      return 'linen';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('lms_dark_mode', JSON.stringify(darkMode));
    } catch {
      // Ignore storage errors
    }
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem('lms_bg_preset', bgPreset);
    } catch {
      // Ignore storage errors
    }
    const root = document.documentElement;
    root.setAttribute('data-bg-preset', bgPreset);
    root.setAttribute('data-theme', bgPreset);
  }, [bgPreset]);

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  return (
    <ThemeContext.Provider value={{ darkMode, toggleDarkMode, bgPreset, setBgPreset }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);