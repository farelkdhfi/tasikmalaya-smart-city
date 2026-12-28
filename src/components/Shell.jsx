import { ChevronDown, FileText, House, LayoutGrid, Phone, Search } from 'lucide-react'
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import logo from '../assets/images/logotasik.png'
import { GROUPS } from '../data/services'
import { openAssistant, showCity } from '../lib/bus'
import { useStore } from '../lib/store'
import { setView, setVisible } from '../world/bridge'
import SearchBody from './SearchDialog'
import Toaster from './Toaster'
import { Dialog } from './ui'
import UmbrellaIcon from './UmbrellaIcon'
import World from './World'

const AssistantSheet = lazy(() => import('./AssistantSheet'))
const same = (a, b) => a.toLowerCase() === b.toLowerCase().replace(/\/$/, '')

function Menu({ group, open, onToggle, onClose, active }) {
  return (
    <div className="relative">
      <button type="button" aria-expanded={open} onClick={onToggle}
        className={`flex min-h-10 items-center gap-1 rounded-full px-4 font-display font-semibold transition-colors hover:bg-raised ${active ? 'text-gold' : ''}`}>
        {group.title}<ChevronDown size={16} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul className="rounded-3xl absolute top-full left-0 mt-2 w-96 border border-line bg-panel p-3">
          {group.items.map((s) => (
            <li key={s.to}>
              <Link to={s.to} onClick={onClose} className="block rounded-2xl px-4 py-2.5 hover:bg-raised">
                <span className="block font-medium">{s.label}</span>
                <span className="block text-[15px] text-muted">{s.desc}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function Shell() {
  const { pathname } = useLocation()
  const [menu, setMenu] = useState(null)
  const [search, setSearch] = useState(false)
  const [asking, setAsking] = useState(null)
  const [lite, setLite] = useStore('lite', false)
  const nav = useRef(null)
  const tabs = useRef(null)
  const group = GROUPS.find((g) => g.items.some((s) => same(s.to, pathname)))
  const onAssistant = same('/virtual-assistant', pathname)
  const [showcase, setShowcase] = useState(false)
  const closeAssistant = useCallback(() => { setAsking(null); showCity(false) }, [])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    setView(pathname)
    showCity(false)
    const el = tabs.current?.querySelector('[aria-current="page"]')
    if (el) tabs.current.scrollLeft = el.offsetLeft - 24
  }, [pathname])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') { setMenu(null); if (!document.querySelector('dialog[open]')) closeAssistant() }
      const typing = e.target.closest?.('input, textarea, select, dialog')
      if ((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) {
        e.preventDefault()
        setSearch(true)
      }
    }
    const onDown = (e) => { if (!nav.current?.contains(e.target)) setMenu(null) }
    const onAsk = (e) => setAsking({ q: e.detail })
    const onShow = (e) => { setShowcase(e.detail); setVisible('showcase', e.detail) }
    window.addEventListener('tsc:showcase', onShow)
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('tsc:assistant', onAsk)
    return () => { window.removeEventListener('tsc:showcase', onShow); window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onDown); window.removeEventListener('tsc:assistant', onAsk) }
  }, [closeAssistant])

  const mobile = 'flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[13px] font-medium'
  const tone = ({ isActive }) => `${mobile} ${isActive ? 'text-gold' : 'text-muted'}`

  return (
    <>
      <World />
      {/* Lapisan ini tembus klik supaya kota di belakang tetap bisa diputar. */}
      <div className="pointer-events-none relative z-10 flex min-h-dvh flex-col pb-14 lg:pb-0 [&_.bg-night]:pointer-events-auto">
        <a href="#isi" className="sr-only z-50 bg-panel p-3 focus:not-sr-only focus:fixed">Langsung ke isi</a>
        <header className="glass pointer-events-auto sticky top-0 z-30 border-b border-line">
          <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
            <Link to="/" className="flex items-center gap-2.5 font-display font-semibold">
              <img src={logo} alt="" className="h-8 w-auto" />Tasikmalaya Smart City
            </Link>
            <nav ref={nav} aria-label="Utama" className="hidden items-center gap-1 lg:flex">
              {GROUPS.map((g) => (
                <Menu key={g.id} group={g} active={g === group} open={menu === g.id} onToggle={() => setMenu(menu === g.id ? null : g.id)} onClose={() => setMenu(null)} />
              ))}
            </nav>
            <div className="ml-auto flex items-center gap-1">
              <button type="button" className="btn-icon" onClick={() => setSearch(true)} aria-label="Cari layanan" title="Cari (tekan /)"><Search size={20} /></button>
              <div className="hidden items-center gap-1 lg:flex">
                <NavLink to="/laporan" className={({ isActive }) => `flex min-h-10 items-center rounded-full px-4 font-display font-semibold hover:bg-raised ${isActive ? 'text-gold' : ''}`}>Laporan</NavLink>
                <NavLink to="/virtual-assistant" className={({ isActive }) => `flex min-h-10 items-center rounded-full px-4 font-display font-semibold hover:bg-raised ${isActive ? 'text-gold' : ''}`}>Asisten</NavLink>
                <Link to="/Emergency" className="btn btn-danger ml-2"><Phone size={16} />Darurat</Link>
              </div>
            </div>
          </div>
        </header>

        {group && (
          <nav aria-label={`Layanan ${group.title}`} className="glass pointer-events-auto border-b border-line">
            <div ref={tabs} className="mx-auto flex max-w-6xl gap-6 overflow-x-auto px-4 [scrollbar-width:none] sm:px-6">
              {group.items.map((s) => (
                <NavLink key={s.to} to={s.to} className={({ isActive }) => `-mb-px flex min-h-12 items-center border-b-2 font-display text-[15px] font-semibold whitespace-nowrap transition-colors ${isActive ? 'border-gold text-ink' : 'border-transparent text-muted hover:text-ink'}`}>{s.label}</NavLink>
              ))}
            </div>
          </nav>
        )}

        <main id="isi" data-showcase={showcase || undefined} className={`flex-1 transition-opacity duration-500 ${showcase && !lite ? 'invisible opacity-0' : ''}`}>
          <Suspense fallback={<p className="mx-auto max-w-6xl px-4 py-16 text-muted sm:px-6" role="status">Memuat halaman…</p>}><Outlet /></Suspense>
        </main>

        {!onAssistant && !(showcase && !lite) && (
          <footer className="border-t border-line bg-night">
            <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-8 text-[15px] text-muted sm:px-6 md:flex-row md:justify-between">
              <div className="max-w-xl space-y-1.5">
                <p>Proyek mandiri, bukan kanal resmi Pemerintah Kota Tasikmalaya. Data yang kamu isi hanya tersimpan di browser ini.</p>
                <p>Bentuk bangunan dan jalan dari OpenStreetMap, tinggi bangunan perkiraan. Data lain: Open-Meteo, BMKG, ATCS Kota Tasikmalaya.</p>
              </div>
              <div className="flex flex-wrap items-start gap-x-5 gap-y-2">
                <button type="button" className="link" aria-pressed={lite} onClick={() => setLite(!lite)}>{lite ? 'Nyalakan kota 3D' : 'Matikan kota 3D'}</button>
                <Link to="/data" className="link">Kelola data saya</Link>
              </div>
            </div>
          </footer>
        )}
      </div>

      {/* Di halaman Darurat tombol ini disembunyikan supaya tidak menutupi tombol telepon. */}
      {!onAssistant && !asking && !same('/Emergency', pathname) && (
        <button type="button" onClick={() => openAssistant()} aria-label="Tanya kota" title="Tanya kota"
          className={`btn btn-primary fixed z-30 hidden! size-12 min-h-12! px-0! right-5 bottom-6 ${pathname === '/' ? 'lg:inline-flex! lg:w-auto lg:px-6!' : 'xl:inline-flex!'}`}>
          <UmbrellaIcon size={23} />{pathname === '/' && <span className="hidden lg:inline">Tanya kota</span>}
        </button>
      )}
      {showcase && !lite && <button type="button" className="btn btn-secondary fixed bottom-18 left-4 z-30 max-sm:hidden lg:bottom-6 lg:left-6" onClick={() => { showCity(false); setView(pathname) }}>Kembali ke halaman</button>}
      {asking && !onAssistant && <Suspense fallback={null}><AssistantSheet question={asking.q} onClose={closeAssistant} /></Suspense>}

      <nav aria-label="Navigasi cepat" className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-night pb-[env(safe-area-inset-bottom)] lg:hidden">
        <NavLink to="/" end className={tone}><House size={20} />Beranda</NavLink>
        <button type="button" className={`${mobile} text-muted`} onClick={() => setSearch(true)}><LayoutGrid size={20} />Layanan</button>
        <NavLink to="/laporan" className={tone}><FileText size={20} />Laporan</NavLink>
        <NavLink to="/virtual-assistant" className={tone}><UmbrellaIcon size={20} />Asisten</NavLink>
        <NavLink to="/Emergency" className={`${mobile} text-danger`}><Phone size={20} />Darurat</NavLink>
      </nav>

      <Dialog open={search} onClose={() => setSearch(false)} title="Cari layanan"><SearchBody onClose={() => setSearch(false)} /></Dialog>
      <Toaster />
    </>
  )
}
