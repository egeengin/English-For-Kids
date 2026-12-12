import { useState } from 'react';

const button = 'rounded-xl border border-sky-200 bg-sky-50 px-3 py-2 text-sm font-bold text-sky-900 disabled:opacity-50';

export default function FamilySyncPanel({ sync }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  if (!sync.configured) return null;

  return (
    <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
      <h3 className="font-black">Cihazlar Arası Senkronizasyon</h3>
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
          {sync.signInWithGoogle && (
            <button type="button" className={button} disabled={sync.busy} onClick={sync.signInWithGoogle}>
              Google ile giriş yap
            </button>
          )}
        </form>
      )}
      {sync.session && (
        <>
          <p className="text-sm">{sync.session.user.email}</p>
          <div className="flex flex-wrap gap-2">
            {sync.linked ? <>
              <button type="button" className={button} disabled={sync.busy} onClick={sync.syncNow}>Şimdi senkronize et</button>
              <button type="button" className={button} disabled={sync.busy} onClick={sync.disconnect}>Bu cihazda duraklat</button>
            </> : <>
              <button type="button" className={button} disabled={sync.busy} onClick={() => sync.connect(true)}>İlk kaydı bu cihazdan yükle</button>
              <button type="button" className={button} disabled={sync.busy} onClick={() => sync.connect(false)}>Bulut kaydını bu cihaza al</button>
            </>}
            <button type="button" className={button} disabled={sync.busy} onClick={sync.downloadCloud}>Bulut yedeğini indir</button>
            <button type="button" className={button} disabled={sync.busy} onClick={sync.downloadLocal}>Cihaz yedeğini indir</button>
            <button type="button" className={button} disabled={sync.busy} onClick={sync.signOut}>Çıkış yap</button>
          </div>
          {!sync.linked && <p className="text-sm text-slate-600">İlk yüklemeyi yalnızca mevcut ilerlemenin göründüğü cihazdan yap.</p>}
        </>
      )}
    </section>
  );
}
