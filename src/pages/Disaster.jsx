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
import { useQuakes } from '../lib/quakes'
import { useScene } from '../lib/useScene'
import { useStore } from '../lib/store'
import { useDistrict, useWeather } from '../lib/weather'

const CATS = ['bencana']
const PLAN = { meet: '', shelter: '', outside: '', role: '' }

// Kategori hujan harian BMKG.
const rainClass = (mm) => (mm >= 150 ? 'ekstrem' : mm >= 100 ? 'sangat lebat' : 'lebat')

export default function Disaster() {
  const now = useNow()
  const [sort, setSort] = useState('baru')
  const [plan, setPlan] = useStore('plan', PLAN)
  const quakes = useQuakes()
  const [district] = useDistrict()
  const weather = useWeather(district)

  const list = useMemo(() => [...(quakes.data ?? [])].sort((a, b) => (sort === 'dekat' ? a.km - b.km : b.t - a.t)), [quakes.data, sort])
  const markers = useMemo(() => [
    ...(quakes.data ?? []).map((q) => ({ id: q.id, point: q.point, label: `M${q.mag}, ${q.area}`, tone: q.mag >= 5 ? 'danger' : 'warn', radius: 4 + q.mag })),
    { id: 'kota', point: CITY, label: 'Tasikmalaya' },
  ], [quakes.data])
  useScene(useMemo(() => ({
    // Arah tiap gempa asli, jaraknya dipadatkan supaya semuanya terlihat dari kota.
    markers: [...(quakes.data ?? [])].sort((a, b) => a.km - b.km).slice(0, 12).map((q) => {
      const [x, z] = toWorld(q.point); const d = Math.hypot(x, z) || 1; const r = 60 + 175 * Math.log10(1 + q.km / 25)
      return { id: q.id, pos: [(x / d) * r, (z / d) * r], label: `M${q.mag.toLocaleString('id-ID')}`, sub: `${q.km} km`, tone: q.mag >= 5 ? 'danger' : 'warn', height: 14 + q.mag * 9, scale: q.mag / 4, onClick: () => pulse(null, 'danger') }
    }),
    pulse: { point: CITY, tone: 'danger' },
  }), [quakes.data]))
  const near = quakes.data?.find((q) => q.km <= 150 && now - q.t < 864e5)
  const wet = weather.data?.days.filter((d) => d.rain >= 50) ?? []
  const set = (k) => (e) => setPlan({ ...plan, [k]: e.target.value })

  return (
    <Page size="lg" title="Kebencanaan" lead="Info gempa dari BMKG, prakiraan hujan lebat, dan persiapan keluarga."
      actions={<button type="button" className="btn btn-secondary" onClick={() => { quakes.refresh(); weather.refresh() }} disabled={quakes.busy}><RotateCw size={16} className={quakes.busy ? 'animate-spin' : ''} />Perbarui</button>}>
      <div className="space-y-3">
        {near && <Notice tone="warn">Dalam 24 jam terakhir ada gempa M{near.mag.toLocaleString('id-ID')} berjarak {near.km} km dari Tasikmalaya, {relative(near.t, now)}. {near.tsunami}</Notice>}
        {weather.data ? (wet.length
          ? <Notice tone="warn">Diperkirakan hujan {rainClass(Math.max(...wet.map((d) => d.rain)))} di {district}: {wet.map((d) => `${day(d.t)} (${num(d.rain)} mm)`).join(', ')}. Waspadai banjir dan longsor.</Notice>
          : <Notice tone="ok">Tidak ada hujan lebat (50 mm per hari atau lebih) dalam prakiraan 7 hari di {district}.</Notice>)
          : weather.failed && <Notice>Prakiraan hujan belum bisa diambil. Periksa koneksi internet.</Notice>}
      </div>
      <Section title="Gempa terbaru" note={quakes.at ? `Sumber: BMKG, diambil pukul ${time(quakes.at)}.` : 'Sumber: BMKG'}
        action={<Segmented label="Urutkan" value={sort} onChange={setSort} options={[['baru', 'Terbaru'], ['dekat', 'Terdekat']]} />}>
        {quakes.data ? (
          <div className="grid gap-6 lg:grid-cols-2">
            <ul className="divide-y divide-line border-y border-line lg:max-h-120 lg:overflow-y-auto">
              {list.map((q) => (
                <li key={q.id} className="flex gap-4 py-3.5">
                  <span className={`w-12 shrink-0 text-2xl font-semibold tracking-tight ${q.mag >= 5 ? 'text-danger' : ''}`}>{q.mag.toLocaleString('id-ID', { minimumFractionDigits: 1 })}</span>
                  <div>
                    <p className="font-medium">{q.km} km dari Tasikmalaya{q.km <= 150 && <> <Badge tone="warn">Dekat</Badge></>}</p>
                    <p className="text-[15px] text-muted">{q.area}. Kedalaman {q.depth}. {dateTime(q.t)} WIB.</p>
                    {q.felt && <p className="text-[15px] text-muted">Dirasakan: {q.felt}</p>}
                  </div>
                </li>
              ))}
            </ul>
            <MapView markers={markers} center={[-4, 114]} zoom={4} className="h-80 lg:h-120" label="Peta gempa terbaru" />
          </div>
        ) : <LoadState failed={quakes.failed} />}
      </Section>
      <Section title="Tas siaga" note="Simpan dalam satu tas di dekat pintu keluar. Periksa tanggal kedaluwarsanya setiap 6 bulan."><Checklist storeKey="check:bag" items={GO_BAG} unit="sudah siap" /></Section>
      <Section title="Rencana keluarga" note="Tersimpan otomatis. Sepakati dengan semua anggota keluarga.">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Titik kumpul di dekat rumah"><input className="input" value={plan.meet} onChange={set('meet')} placeholder="Lapangan RW" /></Field>
          <Field label="Tempat mengungsi"><input className="input" value={plan.shelter} onChange={set('shelter')} placeholder="Rumah paman di Cipedes" /></Field>
          <Field label="Kontak di luar kota"><input className="input" value={plan.outside} onChange={set('outside')} placeholder="Nama dan nomor HP" /></Field>
          <Field label="Siapa menjaga siapa"><input className="input" value={plan.role} onChange={set('role')} placeholder="Ayah menggendong adik, kakak membawa tas" /></Field>
        </div>
      </Section>
      <ReportCenter categories={CATS} title="Laporan bencana" />
    </Page>
  )
}
