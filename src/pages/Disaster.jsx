import { RotateCw } from 'lucide-react'
import { useMemo, useState } from 'react'
import Checklist from '../components/Checklist'
import MapView from '../components/MapView'
import ReportCenter from '../components/ReportCenter'
import { Badge, Field, LoadState, Notice, Page, Section, Segmented } from '../components/ui'
import { GO_BAG } from '../data/checklists'
import { dateTime, day, num, relative, time, useNow } from '../lib/format'
import { CITY } from '../lib/geo'
import { pulse } from '../world/bridge'
import { toWorld } from '../world/geo'
import { bmkg, useQuakes } from '../lib/quakes'
import { useScene } from '../lib/useScene'
import { useStore } from '../lib/store'
import { useDistrict, useWeather } from '../lib/weather'
import { L, locale } from '../lib/lang'

const CATS = ['bencana']
const PLAN = { meet: '', shelter: '', outside: '', role: '' }

// Kategori hujan harian BMKG.
const rainClass = (mm) => (mm >= 150 ? L('hujan ekstrem', 'extreme rain') : mm >= 100 ? L('hujan sangat lebat', 'very heavy rain') : L('hujan lebat', 'heavy rain'))

export default function Disaster() {
  const now = useNow()
  const [sort, setSort] = useState('baru')
  const [plan, setPlan] = useStore('plan', PLAN)
  const quakes = useQuakes()
  const [district] = useDistrict()
  const weather = useWeather(district)

  const list = useMemo(() => [...(quakes.data ?? [])].sort((a, b) => (sort === 'dekat' ? a.km - b.km : b.t - a.t)), [quakes.data, sort])
  const markers = useMemo(() => [
    ...(quakes.data ?? []).map((q) => ({ id: q.id, point: q.point, label: `M${q.mag}, ${bmkg(q.area)}`, tone: q.mag >= 5 ? 'danger' : 'warn', radius: 4 + q.mag })),
    { id: 'kota', point: CITY, label: 'Tasikmalaya' },
  ], [quakes.data])
  useScene(useMemo(() => ({
    // Arah tiap gempa asli, jaraknya dipadatkan supaya semuanya terlihat dari kota.
    markers: [...(quakes.data ?? [])].sort((a, b) => a.km - b.km).slice(0, 12).map((q) => {
      const [x, z] = toWorld(q.point); const d = Math.hypot(x, z) || 1; const r = 60 + 175 * Math.log10(1 + q.km / 25)
      return { id: q.id, pos: [(x / d) * r, (z / d) * r], label: `M${q.mag.toLocaleString(locale())}`, sub: `${q.km} km`, tone: q.mag >= 5 ? 'danger' : 'warn', height: 14 + q.mag * 9, scale: q.mag / 4, onClick: () => pulse(null, 'danger') }
    }),
    pulse: { point: CITY, tone: 'danger' },
  }), [quakes.data]))
  const near = quakes.data?.find((q) => q.km <= 150 && now - q.t < 864e5)
  const wet = weather.data?.days.filter((d) => d.rain >= 50) ?? []
  const set = (k) => (e) => setPlan({ ...plan, [k]: e.target.value })

  return (
    <Page size="lg" title={L('Kebencanaan', 'Disasters')} lead={L('Info gempa dari BMKG, prakiraan hujan lebat, dan persiapan keluarga.', 'BMKG earthquake reports, heavy rain forecasts and family preparation.')}
      actions={<button type="button" className="btn btn-secondary" onClick={() => { quakes.refresh(); weather.refresh() }} disabled={quakes.busy}><RotateCw size={16} className={quakes.busy ? 'animate-spin' : ''} />{L('Perbarui', 'Refresh')}</button>}>
      <div className="space-y-3">
        {near && <Notice tone="warn">{L('Dalam 24 jam terakhir ada gempa M', 'In the last 24 hours there was an M')}{near.mag.toLocaleString(locale())}{L(' berjarak ', ' earthquake ')}{near.km}{L(' km dari Tasikmalaya, ', ' km from Tasikmalaya, ')}{relative(near.t, now)}. {bmkg(near.tsunami)}</Notice>}
        {weather.data ? (wet.length
          ? <Notice tone="warn">{L('Diperkirakan ', 'Expecting ')}{rainClass(Math.max(...wet.map((d) => d.rain)))}{L(' di ', ' in ')}{district}: {wet.map((d) => `${day(d.t)} (${num(d.rain)} mm)`).join(', ')}{L('. Waspadai banjir dan longsor.', '. Watch out for floods and landslides.')}</Notice>
          : <Notice tone="ok">{L('Tidak ada hujan lebat (50 mm per hari atau lebih) dalam prakiraan 7 hari di ', 'No heavy rain (50 mm a day or more) in the 7-day forecast for ')}{district}.</Notice>)
          : weather.failed && <Notice>{L('Prakiraan hujan belum bisa diambil. Periksa koneksi internet.', 'The rain forecast could not be loaded. Check your internet connection.')}</Notice>}
      </div>
      <Section title={L('Gempa terbaru', 'Latest earthquakes')} note={quakes.at ? L(`Sumber: BMKG, diambil pukul ${time(quakes.at)}.`, `Source: BMKG, loaded at ${time(quakes.at)}.`) : L('Sumber: BMKG', 'Source: BMKG')}
        action={<Segmented label={L('Urutkan', 'Sort')} value={sort} onChange={setSort} options={[['baru', L('Terbaru', 'Latest')], ['dekat', L('Terdekat', 'Nearest')]]} />}>
        {quakes.data ? (
          <div className="grid gap-6 lg:grid-cols-2">
            <ul className="divide-y divide-line border-y border-line lg:max-h-120 lg:overflow-y-auto">
              {list.map((q) => (
                <li key={q.id} className="flex gap-4 py-3.5">
                  <span className={`w-12 shrink-0 text-2xl font-semibold tracking-tight ${q.mag >= 5 ? 'text-danger' : ''}`}>{q.mag.toLocaleString(locale(), { minimumFractionDigits: 1 })}</span>
                  <div>
                    <p className="font-medium">{q.km}{L(' km dari Tasikmalaya', ' km from Tasikmalaya')}{q.km <= 150 && <> <Badge tone="warn">{L('Dekat', 'Near')}</Badge></>}</p>
                    <p className="text-[15px] text-muted">{bmkg(q.area)}{L('. Kedalaman ', '. Depth ')}{q.depth}. {dateTime(q.t)}{L(' WIB.', ' WIB.')}</p>
                    {q.felt && <p className="text-[15px] text-muted">{L('Dirasakan: ', 'Felt: ')}{q.felt}</p>}
                  </div>
                </li>
              ))}
            </ul>
            <MapView markers={markers} center={[-4, 114]} zoom={4} className="h-80 lg:h-120" label={L('Peta gempa terbaru', 'Map of recent earthquakes')} />
          </div>
        ) : <LoadState failed={quakes.failed} />}
      </Section>
      <Section title={L('Tas siaga', 'Go bag')} note={L('Simpan dalam satu tas di dekat pintu keluar. Periksa tanggal kedaluwarsanya setiap 6 bulan.', 'Keep it in one bag near the exit. Check expiry dates every 6 months.')}><Checklist storeKey="check:bag" items={GO_BAG} unit={L('sudah siap', 'ready')} /></Section>
      <Section title={L('Rencana keluarga', 'Family plan')} note={L('Tersimpan otomatis. Sepakati dengan semua anggota keluarga.', 'Saved automatically. Agree on it with everyone in the family.')}>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label={L('Titik kumpul di dekat rumah', 'Meeting point near home')}><input className="input" value={plan.meet} onChange={set('meet')} placeholder={L('Lapangan RW', 'Neighbourhood field')} /></Field>
          <Field label={L('Tempat mengungsi', 'Where to evacuate')}><input className="input" value={plan.shelter} onChange={set('shelter')} placeholder={L('Rumah paman di Cipedes', 'Uncle\'s house in Cipedes')} /></Field>
          <Field label={L('Kontak di luar kota', 'Contact outside the city')}><input className="input" value={plan.outside} onChange={set('outside')} placeholder={L('Nama dan nomor HP', 'Name and phone number')} /></Field>
          <Field label={L('Siapa menjaga siapa', 'Who looks after whom')}><input className="input" value={plan.role} onChange={set('role')} placeholder={L('Ayah menggendong adik, kakak membawa tas', 'Dad carries the youngest, the eldest carries the bag')} /></Field>
        </div>
      </Section>
      <ReportCenter categories={CATS} title={L('Laporan bencana', 'Disaster reports')} />
    </Page>
  )
}
