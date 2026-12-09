
import React from 'react';
import { Link } from 'react-router-dom';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected error occurred while rendering this view.',
    };
  }

  componentDidCatch(error, info) {
    console.error('UI ErrorBoundary caught an error:', error, info);
  }

  resetError = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
          <h1 className="text-2xl font-bold text-charcoal dark:text-linen">
            Something went wrong
          </h1>
          <p className="text-sm text-charcoal-muted dark:text-gray-300">
            {this.state.errorMessage}
          </p>
          <div className="pt-2 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={this.resetError}
              className="px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 text-sm font-semibold hover:bg-linen dark:hover:bg-gray-800 transition"
            >
              Try Again
            </button>
            <Link
              to="/catalog"
              onClick={this.resetError}
              className="px-5 py-2.5 rounded-xl bg-sage hover:bg-sage-hover text-white text-sm font-semibold transition"
            >
              Return to Catalog
            </Link>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}