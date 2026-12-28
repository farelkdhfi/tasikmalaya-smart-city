import { ChevronDown, FileText, House, LayoutGrid, Phone, Search } from 'lucide-react'
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { GROUPS } from '../data/services'
import { openAssistant, showCity } from '../lib/bus'
import { useStore } from '../lib/store'
import { setView, setVisible } from '../world/bridge'
import Logo from './Logo'
import SearchBody from './SearchDialog'
import Toaster from './Toaster'
import { Dialog } from './ui'
import UmbrellaIcon from './UmbrellaIcon'
import World from './World'
import { L, setLang, useLang } from '../lib/lang'

const AssistantSheet = lazy(() => import('./AssistantSheet'))
const same = (a, b) => a.toLowerCase() === b.toLowerCase().replace(/\/$/, '')

const NAV = 'flex min-h-10 items-center px-3.5 text-[15px] font-medium transition-colors hover:text-ink'

function Language() {
  const lang = useLang()
  return (
    <div role="group" aria-label={L('Bahasa', 'Language')} className="flex items-center text-[14px] font-medium">
      {[['id', 'ID', 'Bahasa Indonesia'], ['en', 'EN', 'English']].map(([id, label, name]) => (
        <button key={id} type="button" lang={id} aria-label={name} aria-pressed={lang === id} onClick={() => setLang(id)}
          className={`min-h-10 px-1.5 transition-colors ${lang === id ? 'text-ink' : 'text-[#7d7b77] hover:text-ink'}`}>{label}</button>
      ))}
    </div>
  )
}

function Menu({ group, open, onToggle, onClose, active }) {
  return (
    <div className="relative">
      <button type="button" aria-expanded={open} onClick={onToggle}
        className={`${NAV} gap-1 ${active || open ? 'text-ink' : 'text-muted'}`}>
        {group.title}<ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul className="absolute top-full left-1/2 mt-3 w-88 -translate-x-1/2 rounded-3xl bg-[#0d0d0e]/95 p-2.5 backdrop-blur-xl">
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
  const lang = useLang()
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
        <a href="#isi" className="sr-only z-50 bg-panel p-3 focus:not-sr-only focus:fixed">{L('Langsung ke isi', 'Skip to content')}</a>
        <header className="pointer-events-auto sticky top-0 z-30">
          {/* Latar memudar ke bawah, jadi tidak ada batas antara menu dan kota. */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -bottom-8 bg-[linear-gradient(to_bottom,#000_0%,rgb(0_0_0/0.86)_45%,transparent_100%)]" />
          <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr]">
            <Link to="/" aria-label="Tasikmalaya Smart City" className="flex items-center text-white"><Logo className="h-[22px]" /></Link>
            <nav ref={nav} aria-label={L('Utama', 'Main')} className="hidden items-center lg:flex">
              {GROUPS.map((g) => (
                <Menu key={g.id} group={g} active={g === group} open={menu === g.id} onToggle={() => setMenu(menu === g.id ? null : g.id)} onClose={() => setMenu(null)} />
              ))}
              <NavLink to="/laporan" className={({ isActive }) => `${NAV} ${isActive ? 'text-ink' : 'text-muted'}`}>{L('Laporan', 'Reports')}</NavLink>
              <NavLink to="/virtual-assistant" className={({ isActive }) => `${NAV} ${isActive ? 'text-ink' : 'text-muted'}`}>{L('Asisten', 'Assistant')}</NavLink>
            </nav>
            <div className="flex items-center justify-end gap-2">
              <Language />
              <button type="button" className="btn-icon" onClick={() => setSearch(true)} aria-label={L('Cari layanan', 'Search services')} title={L('Cari (tekan /)', 'Search (press /)')}><Search size={18} /></button>
              <Link to="/Emergency" className="btn btn-danger min-h-9! px-4! max-lg:hidden"><Phone size={15} />{L('Darurat', 'Emergency')}</Link>
            </div>
          </div>
        </header>

        {group && (
          <nav aria-label={L(`Layanan ${group.title}`, `${group.title} services`)} className="pointer-events-auto relative">
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-10 -bottom-14 bg-[linear-gradient(to_bottom,rgb(0_0_0/0.9)_0%,rgb(0_0_0/0.82)_55%,transparent_100%)]" />
            <div ref={tabs} className="relative mx-auto flex max-w-6xl gap-6 overflow-x-auto px-4 [scrollbar-width:none] sm:px-6 lg:justify-center">
              {group.items.map((s) => (
                <NavLink key={s.to} to={s.to} className={({ isActive }) => `relative flex min-h-11 items-center text-[14px] font-medium whitespace-nowrap transition-colors after:absolute after:bottom-1.5 after:left-1/2 after:size-1 after:-translate-x-1/2 after:rounded-full after:bg-gold ${isActive ? 'text-ink' : 'text-[#c9c7c1] after:hidden hover:text-ink'}`}>{s.label}</NavLink>
              ))}
            </div>
          </nav>
        )}

        <main id="isi" data-showcase={showcase || undefined} className={`flex-1 transition-opacity duration-500 ${showcase && !lite ? 'invisible opacity-0' : ''}`}>
          <Suspense key={lang} fallback={<p className="mx-auto max-w-6xl px-4 py-16 text-muted sm:px-6" role="status">{L('Memuat halaman…', 'Loading page…')}</p>}><Outlet /></Suspense>
        </main>

        {!onAssistant && !(showcase && !lite) && (
          <footer className="bg-night">
            <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-8 text-[15px] text-muted sm:px-6 md:flex-row md:justify-between">
              <div className="max-w-xl space-y-1.5">
                <p>{L('Proyek mandiri, bukan kanal resmi Pemerintah Kota Tasikmalaya. Data yang kamu isi hanya tersimpan di browser ini.', 'An independent project, not an official channel of the Tasikmalaya City Government. What you enter stays in this browser.')}</p>
                <p>{L('Bentuk bangunan dan jalan dari OpenStreetMap, tinggi bangunan perkiraan. Data lain: Open-Meteo, BMKG, ATCS Kota Tasikmalaya.', 'Building and road shapes from OpenStreetMap, building heights are estimates. Other data: Open-Meteo, BMKG, Tasikmalaya City ATCS.')}</p>
              </div>
              <div className="flex flex-wrap items-start gap-x-5 gap-y-2">
                <button type="button" className="link" aria-pressed={lite} onClick={() => setLite(!lite)}>{lite ? L('Nyalakan kota 3D', 'Turn on 3D city') : L('Matikan kota 3D', 'Turn off 3D city')}</button>
                <Link to="/data" className="link">{L('Kelola data saya', 'Manage my data')}</Link>
              </div>
            </div>
          </footer>
        )}
      </div>

      {/* Di halaman Darurat tombol ini disembunyikan supaya tidak menutupi tombol telepon. */}
      {!onAssistant && !asking && !same('/Emergency', pathname) && (
        <button type="button" onClick={() => openAssistant()} aria-label={L('Tanya kota', 'Ask the city')} title={L('Tanya kota', 'Ask the city')}
          className={`btn btn-primary fixed z-30 hidden! size-12 min-h-12! px-0! right-5 bottom-6 ${pathname === '/' ? 'lg:inline-flex! lg:w-auto lg:px-6!' : 'xl:inline-flex!'}`}>
          <UmbrellaIcon size={23} />{pathname === '/' && <span className="hidden lg:inline">{L('Tanya kota', 'Ask the city')}</span>}
        </button>
      )}
      {showcase && !lite && <button type="button" className="btn btn-secondary fixed bottom-18 left-4 z-30 max-sm:hidden lg:bottom-6 lg:left-6" onClick={() => { showCity(false); setView(pathname) }}>{L('Kembali ke halaman', 'Back to page')}</button>}
      {asking && !onAssistant && <Suspense fallback={null}><AssistantSheet key={lang} question={asking.q} onClose={closeAssistant} /></Suspense>}

      <nav aria-label={L('Navigasi cepat', 'Quick navigation')} className="fixed inset-x-0 bottom-0 z-30 flex bg-[linear-gradient(to_top,#000_70%,rgb(0_0_0/0.82))] pb-[env(safe-area-inset-bottom)] lg:hidden">
        <NavLink to="/" end className={tone}><House size={20} />{L('Beranda', 'Home')}</NavLink>
        <button type="button" className={`${mobile} text-muted`} onClick={() => setSearch(true)}><LayoutGrid size={20} />{L('Layanan', 'Services')}</button>
        <NavLink to="/laporan" className={tone}><FileText size={20} />{L('Laporan', 'Reports')}</NavLink>
        <NavLink to="/virtual-assistant" className={tone}><UmbrellaIcon size={20} />{L('Asisten', 'Assistant')}</NavLink>
        <NavLink to="/Emergency" className={`${mobile} text-danger`}><Phone size={20} />{L('Darurat', 'Emergency')}</NavLink>
      </nav>

      <Dialog open={search} onClose={() => setSearch(false)} title={L('Cari layanan', 'Search services')}><SearchBody onClose={() => setSearch(false)} /></Dialog>
      <Toaster />
    </>
  )
}
