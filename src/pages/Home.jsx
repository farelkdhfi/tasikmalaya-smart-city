import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import DayRidge from '../components/DayRidge'
import Hologram from '../components/LazyHologram'
import StageTools from '../components/StageTools'
import { DISTRICTS } from '../data/places'
import { GROUPS } from '../data/services'
import { openAssistant } from '../lib/bus'
import { at, fullDate, isoDay, relative, time, useNow } from '../lib/format'
import { useQuakes } from '../lib/quakes'
import { NONE } from '../lib/reports'
import { useStore } from '../lib/store'
import { useScene, useStage } from '../lib/useScene'
import { aqiLevel, nextHours, sky, useAir, useDistrict, useWeather } from '../lib/weather'
import { flyTo, getProgress, onProgress, setForecast, setView } from '../world/bridge'
import { PLACES, VIEWS } from '../world/views'

const INTRO = {
  kota: 'Cuaca per kecamatan, rute, kesehatan, agenda, dan sampah. Semuanya terikat ke peta kota yang sama.',
  keamanan: 'Kamera ATCS, nomor darurat, gempa BMKG, dan kantor polisi terdekat.',
  belajar: 'Kelas singkat, pemeriksa penipuan, jejak karbon, dan tumbuh kembang anak.',
}

function rainLine(hours) {
  const top = hours.slice(0, 14).reduce((a, b) => (b.chance > a.chance ? b : a))
  if (top.chance < 40) return 'Kecil kemungkinan hujan.'
  if (top === hours[0]) return `Peluang hujan ${top.chance}% saat ini.`
  return `Peluang hujan tertinggi ${top.chance}% pukul ${time(top.t)}.`
}

function Loading() {
  const p = useSyncExternalStore(onProgress, getProgress)
  const [lite] = useStore('lite', false)
  if (lite || p >= 1) return null
  return <p className="text-[15px] text-muted" role="status">Membangun kota dari peta, {Math.round(p * 100)}%</p>
}

function Group({ group, right }) {
  const view = `home:${group.id}`
  const peek = (to) => { const v = VIEWS[to.toLowerCase()]; if (v) flyTo(v.point, Math.min(v.r, 150)) }
  return (
    <section data-view={view} className="relative flex min-h-[115svh] items-center">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div data-reserve className={`rounded-3xl glass pointer-events-auto w-full max-w-md border border-line p-6 sm:p-8 ${right ? 'lg:ml-auto' : ''}`} onMouseLeave={() => setView(view)}>
          <h2 className="text-[34px] leading-tight font-semibold">{group.title}</h2>
          <p className="mt-2 text-muted">{INTRO[group.id]}</p>
          <ul className="mt-5 divide-y divide-line border-t border-line">
            {group.items.map((s) => (
              <li key={s.to}>
                <Link to={s.to} onMouseEnter={() => peek(s.to)} onFocus={() => peek(s.to)} className="group block py-3">
                  <span className="block font-display text-[17px] font-semibold group-hover:text-gold">{s.label}</span>
                  <span className="block text-[15px] text-muted">{s.desc}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  const now = useNow()
  const navigate = useNavigate()
  const stage = useStage()
  const [district, setDistrict] = useDistrict()
  const weather = useWeather(district)
  const air = useAir(district)
  const quakes = useQuakes()
  const [reports] = useStore('reports', NONE)
  const [events] = useStore('events', NONE)
  const [question, setQuestion] = useState('')
  useEffect(() => { document.title = 'Tasikmalaya Smart City' }, [])

  const hours = useMemo(() => (weather.data ? nextHours(weather.data.hours, 25, now) : []), [weather.data, now])
  const w = weather.data?.now
  const quake = quakes.data?.reduce((a, b) => (b.km < a.km ? b : a))
  const upcoming = events.filter((e) => e.date >= isoDay(now)).sort((a, b) => a.date.localeCompare(b.date))[0]
  const open = useMemo(() => reports.filter((r) => r.status !== 'selesai'), [reports])

  useScene(useMemo(() => {
    const pin = (id, point, label, sub, to, tone) => ({ id, point, label, sub, tone, onClick: () => navigate(to) })
    return {
      markers: [
        pin('cctv', PLACES['simpang lima'], 'Simpang Lima', 'CCTV langsung', '/traffic'),
        pin('alun', PLACES['alun-alun'], 'Alun-Alun', 'Agenda', '/Calendar', 'gold'),
        pin('rsud', [-7.33217, 108.22525], 'RSUD dr. Soekardjo', 'Kesehatan', '/Health', 'danger'),
        ...open.filter((r) => r.point).slice(0, 5).map((r) => pin(r.id, r.point, r.title, 'Laporan kamu', '/laporan', 'warn')),
        pin('polres', [-7.30799, 108.19616], 'Polres', 'Kepolisian', '/police-call-center'),
        pin('unsil', PLACES.unsil, 'Unsil', 'Akademi digital', '/education-center'),
        pin('situ', PLACES['situ gede'], 'Situ Gede', 'Jejak karbon', '/green', 'ok'),
        { id: 'galunggung', point: [-7.25, 108.058], label: 'Gunung Galunggung', sub: '2.168 m', tone: 'muted', height: 285, scale: 0.2 },
      ],
    }
  }, [navigate, open]))

  // Kamera berpindah mengikuti bagian yang sedang dibaca.
  useEffect(() => {
    let current = '/'
    const io = new IntersectionObserver((list) => list.forEach((e) => {
      const v = e.target.dataset.view
      if (e.isIntersecting && v !== current) { current = v; setView(v) }
    }), { rootMargin: '-45% 0px -45% 0px' })
    stage.current.querySelectorAll('[data-view]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [stage])

  const scrub = useCallback((h) => setForecast(h && {
    hour: (new Date(h.t).getUTCHours() + 7) % 24, cloud: h.code >= 51 ? 0.95 : [0.05, 0.25, 0.5, 0.85][h.code] ?? 0.8, rain: h.code >= 51 ? Math.min(1, 0.35 + h.rain * 0.2) : 0,
  }), [])
  useEffect(() => () => setForecast(null), [])

  return (
    <div ref={stage}>
      <section data-view="/" className="relative flex min-h-[calc(100svh-7.5rem)] flex-col justify-between lg:min-h-[calc(100svh-4rem)]">
        <div className="absolute inset-0 bg-[linear-gradient(100deg,rgb(0_0_0/0.82)_0%,rgb(0_0_0/0.45)_38%,transparent_62%)]" />
        <div className="scrim absolute inset-x-0 bottom-0 h-72" />
        <StageTools />
        <div className="relative mx-auto w-full max-w-6xl px-4 pt-8 sm:px-6 md:pt-12">
          <div data-reserve className="max-w-xl">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pr-24 text-[15px] sm:pr-0">
              <p>{fullDate(now)}</p>
              <label className="pointer-events-auto flex items-center gap-2">Kecamatan
                <select className="input w-auto! py-1!" value={district} onChange={(e) => setDistrict(e.target.value)}>
                  {DISTRICTS.map((d) => <option key={d.name}>{d.name}</option>)}
                </select>
              </label>
            </div>
            <h1 className="mt-5 text-[38px] leading-[1.06] font-medium sm:text-[52px] md:text-[64px]">
              {w ? <>{district} {Math.round(w.temp)}°, {sky(w.code).toLowerCase()}. {hours.length > 0 && rainLine(hours)}</> : 'Tasikmalaya hari ini.'}
            </h1>
            <div className="pointer-events-auto mt-6 flex flex-wrap gap-2">
              <Link to="/laporan?baru=1" className="btn btn-primary">Buat laporan</Link>
              <Link to="/traffic" className="btn btn-secondary">Lihat CCTV</Link>
              <Link to="/Transport" className="btn btn-secondary">Cari rute</Link>
            </div>
          </div>
        </div>
        <div data-reserve className="relative mx-auto w-full max-w-6xl px-4 pt-6 pb-6 sm:px-6 lg:pr-56">
          <Loading />
          {hours.length > 1 ? <DayRidge hours={hours} onSelect={scrub} /> : (
            <p className="py-6 text-muted" role="status">{weather.failed ? 'Cuaca belum bisa diambil. Periksa koneksi internet.' : 'Mengambil cuaca…'}</p>
          )}
        </div>
      </section>

      <section aria-label="Ringkasan" className="border-y border-line bg-night">
        <div className="mx-auto grid max-w-6xl px-4 sm:px-6 md:grid-cols-3 md:divide-x md:divide-line">
          <Link to="/Information" className="group border-b border-line py-5 md:border-b-0 md:pr-6">
            <p className="text-[15px] text-muted">Kualitas udara</p>
            <p className="mt-1 font-display text-lg font-semibold group-hover:text-gold">{air.data ? `${aqiLevel(air.data.now.aqi).label}, indeks ${air.data.now.aqi}` : air.failed ? 'Belum bisa diambil' : 'Mengambil data…'}</p>
          </Link>
          <Link to="/regional-disaster" className="group border-b border-line py-5 md:border-b-0 md:px-6">
            <p className="text-[15px] text-muted">Gempa terbaru yang paling dekat</p>
            <p className="mt-1 font-display text-lg font-semibold group-hover:text-gold">{quake ? `M${quake.mag.toLocaleString('id-ID')}, ${quake.km} km dari kota, ${relative(quake.t, now)}` : quakes.failed ? 'Belum bisa diambil' : 'Mengambil data…'}</p>
          </Link>
          <Link to={open.length || !upcoming ? '/laporan' : '/Calendar'} className="group py-5 md:pl-6">
            <p className="text-[15px] text-muted">{open.length || !upcoming ? 'Laporan kamu' : 'Agenda berikutnya'}</p>
            <p className="mt-1 font-display text-lg font-semibold group-hover:text-gold">
              {open.length ? `${open.length} belum selesai` : upcoming ? `${upcoming.title}, ${relative(at(upcoming.date, upcoming.time || '08:00'), now)}` : 'Belum ada laporan'}
            </p>
          </Link>
        </div>
      </section>

      {GROUPS.map((g, i) => <Group key={g.id} group={g} right={i % 2 === 1} />)}

      <section data-view="home:asisten" className="relative flex min-h-[110svh] items-center">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-6 px-4 sm:px-6 lg:grid-cols-2">
          <Hologram mood="idle" onTap={() => openAssistant()} className="pointer-events-auto h-80 w-full lg:h-140" />
          <div data-reserve className="rounded-3xl glass pointer-events-auto border border-line p-6 sm:p-8">
            <h2 className="text-[34px] leading-tight font-semibold">Bicara dengan kotanya</h2>
            <p className="mt-2 text-muted">Asisten ini membaca cuaca, gempa, dan laporanmu, lalu menggerakkan kota sesuai jawabannya. Ketik atau pakai suara.</p>
            <form className="mt-5 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (question.trim()) { openAssistant(question.trim()); setQuestion('') } }}>
              <input className="input" aria-label="Tanya asisten" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Terbang ke Situ Gede" />
              <button className="btn btn-primary">Tanya</button>
            </form>
          </div>
        </div>
      </section>
    </div>
  )
}
