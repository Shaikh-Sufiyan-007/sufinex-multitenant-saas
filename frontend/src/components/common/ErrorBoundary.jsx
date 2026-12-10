import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error, info) {
    console.error('Page ErrorBoundary caught an error:', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
    this.props.onReset?.();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 rounded-2xl bg-ow-lightCard dark:bg-ow-card border border-rose-500/30 text-center space-y-3">
          <h2 className="text-base font-bold text-rose-600 dark:text-rose-400">
            Something went wrong while loading this page
          </h2>
          <p className="text-xs text-ow-lightMuted dark:text-ow-stone">
            {this.state.errorMessage}
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            className="inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold text-ow-bg bg-ow-grass hover:bg-ow-emerald transition"
          >
            Try Again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
