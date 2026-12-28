import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';

function extractEntryScript(htmlText) {
  const match = htmlText.match(/src=["'](\.\/assets\/index-[^"']+\.js)["']/i);
  return match ? match[1] : null;
}

export default function UpdateBanner() {
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.location.protocol.startsWith('http')) return undefined;
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') return undefined;

    const currentScriptEl = document.querySelector('script[type="module"][src*="/assets/index-"]');
    const currentSrc = currentScriptEl?.getAttribute('src') || null;
    if (!currentSrc) return undefined;

    let cancelled = false;
    const checkForUpdate = async () => {
      try {
        const res = await fetch(`./index.html?t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) return;
        const html = await res.text();
        const latestSrc = extractEntryScript(html);
        if (!cancelled && latestSrc && latestSrc !== currentSrc) {
          setUpdateAvailable(true);
        }
      } catch {
        // Ignore offline/network errors during version check
      }
    };

    const initialTimer = window.setTimeout(checkForUpdate, 15000);
    const interval = window.setInterval(checkForUpdate, 180000);
    window.addEventListener('focus', checkForUpdate);
    return () => {
      cancelled = true;
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
      window.removeEventListener('focus', checkForUpdate);
    };
  }, []);

  if (!updateAvailable) return null;

  const handleReload = () => {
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

  return (
    <div className="fixed bottom-20 sm:bottom-5 right-4 z-50 print:hidden">
      <button
        type="button"
        onClick={handleReload}
        className="flex items-center gap-2 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white px-4 py-2.5 text-xs sm:text-sm font-display font-black shadow-xl border-2 border-amber-400 cursor-pointer transition active:scale-95"
      >
        <RefreshCw className="w-4 h-4 text-amber-300" />
        <span>New version ready — Tap to refresh</span>
      </button>
    </div>
  );
}
