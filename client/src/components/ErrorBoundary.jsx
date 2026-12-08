
import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-linen dark:bg-charcoal-slate">
          <div className="max-w-md w-full bg-white dark:bg-charcoal p-8 rounded-2xl shadow-md border border-gray-200 dark:border-gray-700 text-center">
            <h1 className="text-xl font-bold text-charcoal dark:text-linen mb-2">
              Something went wrong
            </h1>
            <p className="text-sm text-charcoal-muted dark:text-gray-300 mb-6">
              An unexpected error occurred while rendering this view. Refresh the page or return to the home screen.
            </p>
            <button
              type="button"
              onClick={() => (window.location.href = '/')}
              className="px-5 py-2.5 rounded-xl bg-sage text-white font-medium hover:bg-sage-hover transition"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}