import { ChevronDown, FileText, House, LayoutGrid, MessageCircle, Phone, Search } from 'lucide-react'
import { Suspense, useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import logo from '../assets/images/logotasik.png'
import { GROUPS } from '../data/services'
import SearchBody from './SearchDialog'
import Toaster from './Toaster'
import { Dialog } from './ui'

const same = (a, b) => a.toLowerCase() === b.toLowerCase().replace(/\/$/, '')

function Menu({ group, open, onToggle, onClose, active }) {
  return (
    <div className="relative">
      <button type="button" aria-expanded={open} onClick={onToggle}
        className={`flex min-h-10 items-center gap-1 rounded-lg px-3 font-medium transition-colors hover:bg-wash ${active ? 'text-brand' : ''}`}>
        {group.title}<ChevronDown size={16} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul className="absolute top-full left-0 mt-2 w-96 rounded-xl border border-line bg-white p-2 shadow-[0_12px_32px_-8px_rgb(18_26_43/0.2)]">
          {group.items.map((s) => (
            <li key={s.to}>
              <Link to={s.to} onClick={onClose} className="block rounded-lg px-3 py-2.5 hover:bg-wash">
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
  const nav = useRef(null)
  const tabs = useRef(null)
  const group = GROUPS.find((g) => g.items.some((s) => same(s.to, pathname)))

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    const el = tabs.current?.querySelector('[aria-current="page"]')
    if (el) tabs.current.scrollLeft = el.offsetLeft - 24
  }, [pathname])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setMenu(null)
      const typing = e.target.closest?.('input, textarea, select, dialog')
      if ((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey))) {
        e.preventDefault()
        setSearch(true)
      }
    }
    const onDown = (e) => { if (!nav.current?.contains(e.target)) setMenu(null) }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onDown) }
  }, [])

  const mobile = 'flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[13px] font-medium'
  const tone = ({ isActive }) => `${mobile} ${isActive ? 'text-brand' : 'text-muted'}`

  return (
    <div className="flex min-h-dvh flex-col pb-14 lg:pb-0">
      <a href="#isi" className="sr-only z-50 bg-white p-3 focus:not-sr-only focus:fixed">Langsung ke isi</a>
      <header className="sticky top-0 z-30 border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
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
              <NavLink to="/laporan" className={({ isActive }) => `flex min-h-10 items-center rounded-lg px-3 font-medium hover:bg-wash ${isActive ? 'text-brand' : ''}`}>Laporan</NavLink>
              <NavLink to="/virtual-assistant" className={({ isActive }) => `flex min-h-10 items-center rounded-lg px-3 font-medium hover:bg-wash ${isActive ? 'text-brand' : ''}`}>Asisten</NavLink>
              <Link to="/Emergency" className="btn btn-danger ml-2"><Phone size={16} />Darurat</Link>
            </div>
          </div>
        </div>
      </header>

      {group && (
        <nav aria-label={`Layanan ${group.title}`} className="border-b border-line">
          <div ref={tabs} className="mx-auto flex max-w-6xl gap-6 overflow-x-auto px-4 [scrollbar-width:none] sm:px-6">
            {group.items.map((s) => (
              <NavLink key={s.to} to={s.to} className={({ isActive }) => `-mb-px flex min-h-12 items-center border-b-2 text-[15px] font-medium whitespace-nowrap transition-colors ${isActive ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-ink'}`}>{s.label}</NavLink>
            ))}
          </div>
        </nav>
      )}

      <main id="isi" className="flex-1">
        <Suspense fallback={<p className="mx-auto max-w-6xl px-4 py-16 text-muted sm:px-6" role="status">Memuat halaman…</p>}><Outlet /></Suspense>
      </main>

      <footer className="border-t border-line bg-wash">
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-8 text-[15px] text-muted sm:px-6 md:flex-row md:justify-between">
          <div className="max-w-xl space-y-1.5">
            <p>Proyek mandiri, bukan kanal resmi Pemerintah Kota Tasikmalaya. Data yang kamu isi hanya tersimpan di browser ini.</p>
            <p>Sumber: Open-Meteo, BMKG, OpenStreetMap, ATCS Kota Tasikmalaya.</p>
          </div>
          <Link to="/data" className="link self-start">Kelola data saya</Link>
        </div>
      </footer>

      <nav aria-label="Navigasi cepat" className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        <NavLink to="/" end className={tone}><House size={20} />Beranda</NavLink>
        <button type="button" className={`${mobile} text-muted`} onClick={() => setSearch(true)}><LayoutGrid size={20} />Layanan</button>
        <NavLink to="/laporan" className={tone}><FileText size={20} />Laporan</NavLink>
        <NavLink to="/virtual-assistant" className={tone}><MessageCircle size={20} />Asisten</NavLink>
        <NavLink to="/Emergency" className={`${mobile} text-danger`}><Phone size={20} />Darurat</NavLink>
      </nav>

      <Dialog open={search} onClose={() => setSearch(false)} title="Cari layanan"><SearchBody onClose={() => setSearch(false)} /></Dialog>
      <Toaster />
    </div>
  )
}
