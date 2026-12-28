import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Setelah deploy baru, tab lama bisa meminta berkas yang sudah tidak ada. Muat ulang sekali.
window.addEventListener('vite:preloadError', (e) => {
  const last = Number(sessionStorage.getItem('tsc-reload') ?? 0)
  if (Date.now() - last < 30e3) return
  sessionStorage.setItem('tsc-reload', String(Date.now()))
  e.preventDefault()
  window.location.reload()
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
