import { useState } from 'react';

const button = 'rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-sm font-bold text-sky-900 disabled:opacity-50';

export default function FamilySyncPanel({ sync }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  if (!sync.configured) return null;

  return (
    <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
      <h3 className="font-black">Cihazlar Arası Senkronizasyon</h3>
      <p className="text-xs font-semibold text-slate-600">
        Google gerekmez: E-posta ve şifre ile tüm cihazlarda senkronize edebilirsin.
      </p>
      {sync.status && <p className="text-sm text-slate-700" role="status">{sync.status}</p>}
      {!sync.session && (
        <form className="flex flex-wrap items-end gap-3" onSubmit={(event) => {
          event.preventDefault();
          sync.signIn(email.trim(), password);
          setPassword('');
        }}>
          <label className="text-sm font-bold">Ebeveyn e-postası
            <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 p-2" />
          </label>
          <label className="text-sm font-bold">Şifre
            <input required type="password" autoComplete="current-password" value={password}
              onChange={(event) => setPassword(event.target.value)} className="mt-1 block w-full rounded-lg border border-slate-300 p-2" />
          </label>
          <button type="submit" className={button} disabled={sync.busy}>Giriş yap</button>
          {sync.signInWithOtp && (
            <button type="button" className={button} disabled={sync.busy || !email.trim()} onClick={() => sync.signInWithOtp(email.trim())}>
              E-postaya giriş linki gönder
            </button>
          )}
          {sync.signInWithGoogle && (
            <button type="button" className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 disabled:opacity-50" disabled={sync.busy} onClick={sync.signInWithGoogle}>
              Google ile giriş yap (opsiyonel)
            </button>
          )}
        </form>
      )}
      {sync.session && (
        <>
          <p className="text-sm">{sync.session.user.email}</p>
          {sync.conflict && (
            <div className="rounded-xl border-2 border-amber-300 bg-amber-50 p-3 space-y-2">
              <p className="text-xs font-extrabold text-amber-950">
                İki cihazda farklı değişiklikler algılandı. Hangi kopya geçerli olsun?
              </p>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="rounded-xl bg-amber-500 hover:bg-amber-600 px-3 py-1.5 text-xs font-black text-white disabled:opacity-50" disabled={sync.busy} onClick={sync.pushLocalToCloud}>
                  Bu cihazdakini buluta yükle
                </button>
                <button type="button" className="rounded-xl bg-sky-600 hover:bg-sky-700 px-3 py-1.5 text-xs font-black text-white disabled:opacity-50" disabled={sync.busy} onClick={sync.pullCloudToDevice || (() => sync.connect(false))}>
                  Buluttakini bu cihaza al
                </button>
              </div>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            {sync.linked && (
              <>
                <button type="button" className={button} disabled={sync.busy} onClick={sync.syncNow}>Şimdi senkronize et</button>
                <button type="button" className={button} disabled={sync.busy} onClick={sync.disconnect}>Bu cihazda duraklat</button>
              </>
            )}
            <button type="button" className={button} disabled={sync.busy} onClick={sync.pushLocalToCloud}>Bu cihazdaki ilerlemeyi buluta yükle</button>
            <button type="button" className={button} disabled={sync.busy} onClick={sync.pullCloudToDevice || (() => sync.connect(false))}>Bulut kaydını bu cihaza al</button>
            <button type="button" className={button} disabled={sync.busy} onClick={sync.downloadCloud}>Bulut yedeğini indir</button>
            <button type="button" className={button} disabled={sync.busy} onClick={sync.downloadLocal}>Cihaz yedeğini indir</button>
            <label className={`${button} cursor-pointer`}>
              Yedek JSON yükle
              <input
                type="file"
                accept="application/json,.json"
                className="sr-only"
                disabled={sync.busy}
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  event.target.value = '';
                  if (!file) return;
                  const text = await file.text();
                  sync.restoreLocal?.(text);
                }}
              />
            </label>
            <button type="button" className={button} disabled={sync.busy} onClick={sync.signOut}>Çıkış yap</button>
          </div>
          {!sync.linked && (
            <p className="text-xs text-slate-600">
              Güncel ilerlemenin olduğu cihazda (ör. Day 16) <strong>Bu cihazdaki ilerlemeyi buluta yükle</strong> seçeneğini kullan; diğer cihazlarda ise <strong>Bulut kaydını bu cihaza al</strong> de.
            </p>
          )}
        </>
      )}
      {!sync.session && (
        <div className="pt-1">
          <label className="inline-block rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 cursor-pointer">
            Yedek JSON yükle
            <input
              type="file"
              accept="application/json,.json"
              className="sr-only"
              disabled={sync.busy}
              onChange={async (event) => {
                const file = event.target.files?.[0];
                event.target.value = '';
                if (!file) return;
                const text = await file.text();
                sync.restoreLocal?.(text);
              }}
            />
          </label>
        </div>
      )}
    </section>
  );
}
