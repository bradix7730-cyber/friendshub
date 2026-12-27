import React from 'react';

interface ErrorBoundaryState {
  error: Error | null;
}

// Catches crashes so the screen shows the real error message instead of a blank page
export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('friendsHub crashed:', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-5">
        <div className="max-w-sm w-full bg-white rounded-2xl p-5 shadow-sm border border-rose-200">
          <h1 className="text-base font-bold text-slate-900">Something went wrong</h1>
          <p className="text-xs text-slate-600 mt-2">Please send this message to the developer:</p>
          <pre className="mt-2 text-[11px] text-rose-700 bg-rose-50 rounded-lg p-2 whitespace-pre-wrap break-words">
            {String(this.state.error.message || this.state.error)}
          </pre>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 w-full py-2 rounded-xl text-xs font-bold text-white bg-purple-600"
          >
            Reload
          </button>
        </div>
      </div>
    );
  }
}
