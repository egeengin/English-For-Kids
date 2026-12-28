import { useCallback, useEffect, useRef, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  applyProgress, captureProgress, hasProgress, LINK_KEY, ProgressConflict, readLink, validateSnapshot,
} from './familyProgress.js';
import { connectDevice, createProgressApi, replaceCloudWithDevice, syncDevice } from './familySync.js';

const url = import.meta.env.VITE_FAMILY_SUPABASE_URL;
const key = import.meta.env.VITE_FAMILY_SUPABASE_PUBLISHABLE_KEY;
const client = url && key ? createClient(url, key, {
  auth: { storageKey: 'english_island_parent_auth_v1', detectSessionInUrl: true },
}) : null;
const api = client && createProgressApi(client);

function downloadSnapshot(snapshot, fileName) {
  const link = document.createElement('a');
  const href = URL.createObjectURL(new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' }));
  link.href = href;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}

export function useFamilySync(mayApply, onApply) {
  const [session, setSession] = useState(null);
  const [status, setStatus] = useState('');
  const [conflict, setConflict] = useState(false);
  const [busy, setBusy] = useState(false);
  const running = useRef(false);
  const immediateTimer = useRef(null);
  const scope = useRef({ mayApply, onApply });
  useEffect(() => { scope.current = { mayApply, onApply }; }, [mayApply, onApply]);
  useEffect(() => {
    if (!client) return undefined;
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => subscription.unsubscribe();
  }, []);

  const run = useCallback(async (action) => {
    if (running.current) return;
    const perform = async () => {
      running.current = true;
      setBusy(true);
      try {
        await action();
      } catch (error) {
        if (error instanceof ProgressConflict) {
          setConflict(true);
          setStatus('Çakışma var: aşağıdan hangi kopyanın kullanılacağını seç.');
        } else {
          setStatus(error.message || 'Sync is unavailable. Progress is kept on this device.');
        }
      } finally {
        running.current = false;
        setBusy(false);
      }
    };
    if (navigator.locks?.request) {
      await navigator.locks.request('english-island-family-sync', { ifAvailable: true }, (lock) => lock && perform());
    } else {
      await perform();
    }
  }, []);

  const owner = session?.user?.id;
  const pullAllowed = useCallback(() => scope.current.mayApply, []);
  const runSync = useCallback(() => {
    if (!owner || readLink(localStorage)?.owner !== owner) return;
    return run(async () => {
      if (!navigator.onLine) { setStatus('Offline · saved on this device'); return; }
      const result = await syncDevice({ api, storage: localStorage, owner, mayApply: pullAllowed });
      setConflict(false);
      if (result === 'applied') {
        scope.current.onApply();
        setStatus('Downloaded shared progress.');
      } else {
        setStatus(result === 'synced' ? 'Progress synced' : 'Sync will resume automatically.');
      }
    });
  }, [owner, pullAllowed, run]);

  useEffect(() => {
    if (!owner || !mayApply || readLink(localStorage)) return undefined;
    if (hasProgress(captureProgress(localStorage))) return undefined;
    run(async () => {
      if (!navigator.onLine || readLink(localStorage) || !scope.current.mayApply) return;
      if (hasProgress(captureProgress(localStorage))) return;
      const cloud = await api.read(owner);
      if (!cloud) return;
      await connectDevice({ api, storage: localStorage, owner, seed: false });
      scope.current.onApply();
      setStatus('Shared progress downloaded.');
    });
    return undefined;
  }, [owner, mayApply, run]);

  useEffect(() => {
    if (!owner) return undefined;
    const initial = window.setTimeout(runSync, 1000);
    const interval = window.setInterval(runSync, 10000);
    const scheduleImmediate = () => {
      if (immediateTimer.current) window.clearTimeout(immediateTimer.current);
      immediateTimer.current = window.setTimeout(runSync, 600);
    };
    window.addEventListener('online', runSync);
    window.addEventListener('focus', runSync);
    window.addEventListener('english-island-sync-now', scheduleImmediate);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(initial);
      if (immediateTimer.current) window.clearTimeout(immediateTimer.current);
      window.removeEventListener('online', runSync);
      window.removeEventListener('focus', runSync);
      window.removeEventListener('english-island-sync-now', scheduleImmediate);
    };
  }, [owner, runSync]);

  return {
    configured: Boolean(client),
    session,
    linked: Boolean(owner && readLink(localStorage)?.owner === owner),
    busy,
    conflict,
    status,
    signIn: (email, password) => run(async () => {
      const { error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw error;
      setStatus('Giriş yapıldı. Şimdi bu cihazı bağla.');
    }),
    signInWithOtp: (email) => run(async () => {
      const { error } = await client.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${window.location.origin}${window.location.pathname}` },
      });
      if (error) throw error;
      setStatus('Giriş bağlantısı e-postana gönderildi. Gelen kutunu kontrol et.');
    }),
    signInWithGoogle: () => run(async () => {
      const { error } = await client.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}${window.location.pathname}` },
      });
      if (error) throw error;
    }),
    signOut: () => run(async () => {
      const { error } = await client.auth.signOut({ scope: 'local' });
      if (error) throw error;
      setStatus('');
    }),
    connect: (seed) => run(async () => {
      if (!owner || !scope.current.mayApply) return;
      const local = captureProgress(localStorage);
      if (!seed && hasProgress(local) && !window.confirm('Download the shared copy? This device’s current progress will be backed up first.')) return;
      await connectDevice({ api, storage: localStorage, owner, seed });
      if (!seed) scope.current.onApply();
      setStatus(seed ? 'First cloud copy saved.' : 'Shared progress downloaded.');
    }),
    pushLocalToCloud: () => run(async () => {
      if (!owner) return;
      if (!window.confirm('Bu cihazdaki ilerlemeyi buluta yükleyip eski bulut kaydının üzerine yazmak istiyor musun?')) return;
      await replaceCloudWithDevice({ api, storage: localStorage, owner });
      setConflict(false);
      setStatus('Bu cihazdaki ilerleme buluta yüklendi ve senkronizasyon açıldı.');
    }),
    pullCloudToDevice: () => run(async () => {
      if (!owner) return;
      const cloud = await api.read(owner);
      if (!cloud) throw new Error('Bulutta kayıtlı ilerleme bulunamadı.');
      if (!window.confirm('Buluttaki ilerleme bu cihaza indirilecek (mevcut yerel kopya yedeklenir). Devam edilsin mi?')) return;
      const verified = validateSnapshot(cloud.snapshot);
      applyProgress(localStorage, verified, { owner, revision: cloud.revision, base: verified });
      setConflict(false);
      scope.current.onApply();
      setStatus('Bulut kaydı bu cihaza indirildi ve senkronize edildi.');
    }),
    restoreLocal: (jsonText) => run(async () => {
      const parsed = JSON.parse(jsonText);
      const snapshot = validateSnapshot(parsed);
      const existingLink = readLink(localStorage);
      applyProgress(localStorage, snapshot, existingLink || null);
      scope.current.onApply();
      setStatus('Yedek dosya bu cihaza geri yüklendi.');
    }),
    downloadCloud: () => run(async () => {
      if (!owner) return;
      const cloud = await api.read(owner);
      if (!cloud) throw new Error('There is no shared progress to download.');
      downloadSnapshot(validateSnapshot(cloud.snapshot), 'english-island-shared-progress.json');
    }),
    downloadLocal: () => run(async () => {
      downloadSnapshot(captureProgress(localStorage), 'english-island-device-progress.json');
    }),
    syncNow: runSync,
    disconnect: () => run(async () => {
      localStorage.removeItem(LINK_KEY);
      setStatus('Automatic sync paused on this device.');
    }),
  };
}
