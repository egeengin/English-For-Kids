import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    const msg = String(error?.message || error || '');
    const isChunkError =
      /Failed to fetch dynamically imported module|Importing a module script failed|Loading chunk/i.test(msg);
    if (isChunkError && typeof window !== 'undefined') {
      try {
        const key = 'english_island_chunk_reload_once';
        if (!window.sessionStorage.getItem(key)) {
          window.sessionStorage.setItem(key, '1');
          window.location.reload();
        }
      } catch {
        // ignore storage errors
      }
    }
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    try {
      window.sessionStorage.removeItem('english_island_chunk_reload_once');
    } catch {
      // ignore
    }
    const cleanReload = () => {
      const url = new URL(window.location.href);
      url.searchParams.set('v', String(Date.now()));
      window.location.replace(url.toString());
    };
    if ('caches' in window) {
      caches
        .keys()
        .then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
        .finally(cleanReload);
    } else {
      cleanReload();
    }
  };

  render() {
    if (this.state.hasError) {
      const errorMsg = this.state.error?.message ? String(this.state.error.message) : '';
      return (
        <div className="min-h-screen bg-gradient-to-b from-amber-50 to-sky-100 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-3xl border-4 border-amber-400 shadow-2xl p-6 text-center space-y-4">
            <div className="text-6xl">🧱⚡</div>
            <h1 className="text-2xl font-display font-black text-slate-900">
              Oops! A Tiny Island Glitch!
            </h1>
            <p className="text-sm text-slate-600 font-medium">
              Reload the page to keep playing — your stars and progress are safe!
            </p>
            {errorMsg && (
              <p className="text-[11px] font-mono text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2 break-words">
                {errorMsg}
              </p>
            )}
            <button
              type="button"
              onClick={this.handleReset}
              className="w-full py-3.5 px-6 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-display font-black text-base shadow-lg cursor-pointer transition active:scale-95"
            >
              🔄 Reload Island
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
