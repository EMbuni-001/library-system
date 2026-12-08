
import React, { useEffect, useState } from 'react';
import { ArrowUpIcon } from './Icons';

export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 320);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <div className="no-print sticky bottom-4 sm:bottom-6 z-30 flex justify-center pointer-events-none px-4 pb-2">
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
        className="pointer-events-auto p-3 rounded-full bg-sage hover:bg-sage-hover text-white shadow-lg border border-white/25 transition-all hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-sage-light"
      >
        <ArrowUpIcon className="w-5 h-5" />
      </button>
    </div>
  );
}