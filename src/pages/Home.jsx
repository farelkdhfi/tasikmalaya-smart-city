import { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import DayRidge from '../components/DayRidge'
import { Badge } from '../components/ui'
import { DISTRICTS } from '../data/places'
import { GROUPS } from '../data/services'
import { at, fullDate, isoDay, relative, time, useNow } from '../lib/format'
import { useQuakes } from '../lib/quakes'
import { NONE, STATUS } from '../lib/reports'
import { useStore } from '../lib/store'
import { aqiLevel, nextHours, sky, useAir, useDistrict, useWeather } from '../lib/weather'

function rainLine(hours) {
  const top = hours.slice(0, 14).reduce((a, b) => (b.chance > a.chance ? b : a))
  if (top.chance < 40) return 'Kecil kemungkinan hujan.'
  if (top === hours[0]) return `Peluang hujan ${top.chance}% saat ini.`
  return `Peluang hujan tertinggi ${top.chance}% pukul ${time(top.t)}.`
}

export default function Home() {
  const now = useNow()
  const [district, setDistrict] = useDistrict()
  const weather = useWeather(district)
  const air = useAir(district)
  const quakes = useQuakes()
  const [reports] = useStore('reports', NONE)
  const [events] = useStore('events', NONE)
  useEffect(() => { document.title = 'Tasikmalaya Smart City' }, [])

  const hours = useMemo(() => (weather.data ? nextHours(weather.data.hours, 25, now) : []), [weather.data, now])
  const w = weather.data?.now
  const quake = quakes.data?.reduce((a, b) => (b.km < a.km ? b : a))
  const upcoming = events.filter((e) => e.date >= isoDay(now)).sort((a, b) => a.date.localeCompare(b.date))[0]
  const open = reports.filter((r) => r.status !== 'selesai')

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
      <section className="pt-10 md:pt-16">
        <div className="flex flex-wrap items-center justify-between gap-3 text-[15px] text-muted">
          <p>{fullDate(now)}</p>
          <label className="flex items-center gap-2">Kecamatan
            <select className="input w-auto! py-1!" value={district} onChange={(e) => setDistrict(e.target.value)}>
              {DISTRICTS.map((d) => <option key={d.name}>{d.name}</option>)}
            </select>
          </label>
        </div>
        <h1 className="mt-6 max-w-4xl text-[34px] leading-[1.14] font-semibold tracking-[-0.025em] sm:text-[44px] md:text-[56px]">
          {w ? <>{district} {Math.round(w.temp)}°, {sky(w.code).toLowerCase()}. {hours.length > 0 && rainLine(hours)}</> : 'Tasikmalaya hari ini.'}
        </h1>
        <div className="mt-10">
          {hours.length > 1 ? <DayRidge hours={hours} /> : (
            <p className="rounded-xl bg-wash px-5 py-12 text-muted" role="status">{weather.failed ? 'Cuaca belum bisa diambil. Periksa koneksi internet.' : 'Mengambil cuaca…'}</p>
          )}
        </div>
        <div className="mt-8 flex flex-wrap gap-2">
          <Link to="/laporan?baru=1" className="btn btn-primary">Buat laporan</Link>
          <Link to="/traffic" className="btn btn-secondary">Lihat CCTV</Link>
          <Link to="/Transport" className="btn btn-secondary">Cari rute</Link>
          <Link to="/Information" className="btn btn-ghost">Prakiraan 7 hari</Link>
        </div>
      </section>

      <section aria-label="Ringkasan" className="mt-14 grid border-y border-line md:grid-cols-3 md:divide-x md:divide-line">
        <Link to="/Information" className="group border-b border-line py-5 md:border-b-0 md:pr-6">
          <p className="text-[15px] text-muted">Kualitas udara</p>
          <p className="mt-1 text-lg font-semibold group-hover:text-brand">{air.data ? `${aqiLevel(air.data.now.aqi).label}, indeks ${air.data.now.aqi}` : air.failed ? 'Belum bisa diambil' : 'Mengambil data…'}</p>
        </Link>
        <Link to="/regional-disaster" className="group border-b border-line py-5 md:border-b-0 md:px-6">
          <p className="text-[15px] text-muted">Gempa terbaru yang paling dekat</p>
          <p className="mt-1 text-lg font-semibold group-hover:text-brand">{quake ? `M${quake.mag.toLocaleString('id-ID')}, ${quake.km} km dari kota, ${relative(quake.t, now)}` : quakes.failed ? 'Belum bisa diambil' : 'Mengambil data…'}</p>
        </Link>
        <Link to={open.length || !upcoming ? '/laporan' : '/Calendar'} className="group py-5 md:pl-6">
          <p className="text-[15px] text-muted">{open.length || !upcoming ? 'Laporan kamu' : 'Agenda berikutnya'}</p>
          <p className="mt-1 text-lg font-semibold group-hover:text-brand">
            {open.length ? `${open.length} belum selesai` : upcoming ? `${upcoming.title}, ${relative(at(upcoming.date, upcoming.time || '08:00'), now)}` : 'Belum ada laporan'}
          </p>
        </Link>
      </section>

      <section id="layanan" className="mt-16">
        <h2 className="text-2xl font-semibold">Semua layanan</h2>
        <div className="mt-6 grid gap-x-12 gap-y-10 md:grid-cols-3">
          {GROUPS.map((g) => (
            <div key={g.id}>
              <h3 className="border-b border-ink pb-2.5 font-semibold">{g.title}</h3>
              <ul className="divide-y divide-line">
                {g.items.map((s) => (
                  <li key={s.to}>
                    <Link to={s.to} className="group block py-3.5">
                      <span className="block font-medium group-hover:text-brand">{s.label}</span>
                      <span className="block text-[15px] text-muted">{s.desc}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {open.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-semibold">Laporan yang belum selesai</h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {open.slice(0, 3).map((r) => (
              <li key={r.id}><Link to="/laporan" className="flex items-center justify-between gap-4 py-3.5 hover:text-brand"><span className="truncate font-medium">{r.title}</span><Badge tone={STATUS[r.status].tone}>{STATUS[r.status].label}</Badge></Link></li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
