import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error("StyleLoop crashed:", error, info?.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="mx-auto max-w-lg p-8 text-center">
          <p className="mb-2 font-display text-xl font-semibold">Something broke.</p>
          <p className="mb-4 text-sm text-ink-soft">
            Open your browser console (F12 → Console tab) to see the actual error — that message is what
            will pin down the fix. Details below:
          </p>
          <pre className="mb-4 overflow-x-auto rounded-xl bg-cloud p-3 text-left text-xs text-pink-700">
            {String(this.state.error?.message || this.state.error)}
          </pre>
          <button
            onClick={() => window.location.reload()}
            className="rounded-full bg-pink-500 px-5 py-2 text-sm font-semibold text-white"
          >
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
