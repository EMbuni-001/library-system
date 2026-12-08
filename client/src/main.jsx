
import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import App from './App';
import './index.css';

// Apply saved theme preferences before mount so refreshes stay consistent
try {
  const savedDarkMode = localStorage.getItem('lms_dark_mode');
  if (savedDarkMode && JSON.parse(savedDarkMode) === true) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }

  const savedBgPreset = localStorage.getItem('lms_bg_preset');
  if (savedBgPreset) {
    document.documentElement.setAttribute('data-bg-preset', savedBgPreset);
  }
} catch {
  // Fallback to default light linen theme if storage is unavailable
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>
);