import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'
import { recoverSyncWrite } from './utils/familyProgress.js'

if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', () => {
    try {
      if (!sessionStorage.getItem('vite_preload_reloaded')) {
        sessionStorage.setItem('vite_preload_reloaded', '1')
        window.location.reload()
      }
    } catch {
      window.location.reload()
    }
  })
}

const root = createRoot(document.getElementById('root'))
const mount = () => {
  try {
    recoverSyncWrite(window.localStorage)
  } catch {
    root.render(<main role="alert" className="p-6">The interrupted progress write could not be recovered. Reload to try again.</main>)
    return
  }
  root.render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
  )
}

if (import.meta.env.VITE_FAMILY_SUPABASE_URL && navigator.locks?.request) {
  root.render(<main role="status" className="p-6">Close the other English Island tab to continue here.</main>)
  navigator.locks.request('english-island-active-progress-tab', () => {
    mount()
    // Keep the lock until this page is closed or navigated away.
    return new Promise(() => {})
  })
} else {
  mount()
}
