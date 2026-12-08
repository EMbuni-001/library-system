
import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('lms_dark_mode');
    return saved ? JSON.parse(saved) : false;
  });

  const [bgPreset, setBgPreset] = useState(() => {
    return localStorage.getItem('lms_bg_preset') || 'linen';
  });

  useEffect(() => {
    localStorage.setItem('lms_dark_mode', JSON.stringify(darkMode));
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('lms_bg_preset', bgPreset);
    document.documentElement.setAttribute('data-bg-preset', bgPreset);
  }, [bgPreset]);

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  return (
    <ThemeContext.Provider value={{ darkMode, toggleDarkMode, bgPreset, setBgPreset }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);