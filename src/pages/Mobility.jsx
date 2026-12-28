import { ArrowUpDown, LocateFixed } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import MapView from '../components/MapView'
import { DeleteButton, Page, Section, Segmented } from '../components/ui'
import { num } from '../lib/format'
import { directionsLink, geocode, kmText, locate, reverse, route } from '../lib/geo'
import { NONE } from '../lib/reports'
import { useScene } from '../lib/useScene'
import { uid, useStore } from '../lib/store'
import { toast } from '../lib/toast'
import { B, L, live } from '../lib/lang'

const MODES = live([['car', B('Mobil', 'Car')], ['bike', B('Sepeda', 'Bicycle')], ['foot', B('Jalan kaki', 'Walking')]])
const BLANK = { text: '', point: null }
const duration = (m) => (m < 60 ? L(`${m} menit`, `${m} min`) : L(`${Math.floor(m / 60)} jam`, `${Math.floor(m / 60)} hr`) + (m % 60 ? L(` ${m % 60} menit`, ` ${m % 60} min`) : ''))

function PlaceInput({ label, value, onChange, onMine, choices, onChoose }) {
  return (
    <div>
      <label className="block">
        <span className="mb-1.5 block text-[15px] font-medium">{label}</span>
        <span className="flex gap-1">
          <input className="input" required value={value.text} onChange={(e) => onChange({ text: e.target.value, point: null })} placeholder={L('Nama tempat atau jalan', 'Place or street name')} />
          <button type="button" className="btn-icon md:size-10" onClick={onMine} aria-label={L(`${label}: pakai lokasi saya`, `${label}: use my location`)} title={L('Pakai lokasi saya', 'Use my location')}><LocateFixed size={19} /></button>
        </span>
      </label>
      {choices?.length > 0 && (
        <ul className="mt-1 rounded-lg border border-line">
          {choices.map((c) => <li key={c.point.join()}><button type="button" className="w-full px-3 py-2.5 text-left text-[15px] hover:bg-wash" onClick={() => onChoose(c)}>{c.name}</button></li>)}
        </ul>
      )}
    </div>
  )
}

export default function Mobility() {
  const [from, setFrom] = useState(BLANK)
  const [to, setTo] = useState(BLANK)
  const [mode, setMode] = useState('car')
  const [choices, setChoices] = useState({})
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useStore('routes', NONE)

  const markers = useMemo(() => [
    from.point && { id: 'a', point: from.point, label: L('Asal', 'From') },
    to.point && { id: 'b', point: to.point, label: L('Tujuan', 'To'), tone: 'danger' },
  ].filter(Boolean), [from.point, to.point])

  const run = async (a, b, m) => {
    setBusy(true)
    setResult(null)
    try { setResult(await route(m, a.point, b.point)) } catch { toast(L('Rute tidak ditemukan. Coba titik lain atau periksa koneksi.', 'No route found. Try other points or check your connection.'), 'danger') }
    setBusy(false)
  }

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    const next = {}
    let a = from
    let b = to
    try {
      if (!a.point) {
        const r = await geocode(a.text)
        if (r.length === 1) { a = { text: r[0].name, point: r[0].point }; setFrom(a) } else next.from = r
        if (!r.length) toast(L(`"${a.text}" tidak ditemukan di sekitar Tasikmalaya.`, `"${a.text}" was not found around Tasikmalaya.`), 'danger')
      }
      if (!b.point) {
        if (!from.point) await new Promise((r) => setTimeout(r, 1100)) // batas 1 permintaan per detik dari Nominatim
        const r = await geocode(b.text)
        if (r.length === 1) { b = { text: r[0].name, point: r[0].point }; setTo(b) } else next.to = r
        if (!r.length) toast(L(`"${b.text}" tidak ditemukan di sekitar Tasikmalaya.`, `"${b.text}" was not found around Tasikmalaya.`), 'danger')
      }
    } catch { toast(L('Pencarian tempat gagal. Periksa koneksi internet.', 'The place search failed. Check your internet connection.'), 'danger') }
    setBusy(false)
    setChoices(next)
    if (a.point && b.point) run(a, b, mode)
  }

  const choose = (which, c) => {
    const v = { text: c.name, point: c.point }
    const a = which === 'from' ? v : from
    const b = which === 'to' ? v : to
    if (which === 'from') setFrom(v); else setTo(v)
    setChoices((x) => ({ ...x, [which]: null }))
    if (a.point && b.point) run(a, b, mode)
  }
  const mine = async (set) => {
    try {
      const { point } = await locate()
      set({ text: await reverse(point).catch(() => L('Lokasi saya', 'My location')), point })
      setResult(null)
    } catch (e) { toast(e.message, 'danger') }
  }
  const pick = async (point) => {
    const first = !from.point
    const set = first ? setFrom : setTo
    set({ text: L('Titik di peta', 'Point on the map'), point })
    setResult(null)
    if (!first) run(from, { point }, mode)
    const text = await reverse(point).catch(() => null)
    if (text) set((v) => (v.point === point ? { ...v, text } : v))
  }
  const changeMode = (m) => { setMode(m); if (from.point && to.point) run(from, to, m) }
  const onGround = useRef(null)
  useEffect(() => { onGround.current = pick })
  useScene(useMemo(() => ({
    markers: markers.map((m) => ({ ...m, tone: m.id === 'a' ? 'brand' : 'gold' })), route: result?.line, onGround: (p) => onGround.current(p),
  }), [markers, result]))
  const swap = () => { setFrom(to); setTo(from); setChoices({}); if (from.point && to.point) run(to, from, mode) }
  const save = () => { if (setSaved((l) => [{ id: uid(), from, to, mode }, ...l].slice(0, 20))) toast(L('Rute disimpan', 'Route saved')) }

  return (
    <Page size="lg" title={L('Cari rute', 'Find a route')} lead={L('Ketuk dua titik langsung di kota, atau isi asal dan tujuan di bawah.', 'Tap two points right on the city, or enter a start and destination below.')}>
      <div className="grid gap-8 lg:grid-cols-[22rem_1fr]">
        <div>
          <form onSubmit={submit} className="space-y-4">
            <PlaceInput label={L('Asal', 'From')} value={from} onChange={(v) => { setFrom(v); setResult(null) }} onMine={() => mine(setFrom)} choices={choices.from} onChoose={(c) => choose('from', c)} />
            <PlaceInput label={L('Tujuan', 'To')} value={to} onChange={(v) => { setTo(v); setResult(null) }} onMine={() => mine(setTo)} choices={choices.to} onChoose={(c) => choose('to', c)} />
            <Segmented label={L('Cara bepergian', 'Travel mode')} value={mode} onChange={changeMode} options={MODES} />
            <div className="flex gap-2">
              <button className="btn btn-primary flex-1" disabled={busy}>{busy ? L('Mencari…', 'Searching…') : L('Cari rute', 'Find a route')}</button>
              <button type="button" className="btn btn-secondary" onClick={swap} aria-label={L('Tukar asal dan tujuan', 'Swap start and destination')} title={L('Tukar asal dan tujuan', 'Swap start and destination')}><ArrowUpDown size={18} /></button>
            </div>
          </form>
          {result && (
            <div className="mt-6 border-t border-line pt-5" role="status">
              <p className="text-3xl font-semibold tracking-tight">{duration(result.minutes)}</p>
              <p className="text-muted">{num(result.km, 1)}{L(' km. Belum menghitung kemacetan.', ' km. Traffic is not included.')}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" className="btn btn-secondary" onClick={save}>{L('Simpan rute', 'Save route')}</button>
                <a className="btn btn-ghost" href={directionsLink(to.point)} target="_blank" rel="noreferrer">{L('Buka navigasi', 'Open navigation')}</a>
              </div>
            </div>
          )}
        </div>
        <MapView markers={markers} line={result?.line} fit onPick={pick} className="h-90 lg:h-130" label={L('Peta rute', 'Route map')} />
      </div>
      {result && (
        <Section title={L('Petunjuk jalan', 'Directions')}>
          <ol className="divide-y divide-line border-y border-line">
            {result.steps.map((s, i) => <li key={i} className="flex justify-between gap-6 py-3"><span>{s.text}</span><span className="shrink-0 text-muted">{s.km > 0 && kmText(s.km)}</span></li>)}
          </ol>
        </Section>
      )}
      {saved.length > 0 && (
        <Section title={L('Rute tersimpan', 'Saved routes')}>
          <ul className="divide-y divide-line border-y border-line">
            {saved.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="min-w-0 flex-1"><p className="truncate font-medium">{r.to.text}</p><p className="truncate text-[15px] text-muted">{L('dari ', 'from ')}{r.from.text}, {MODES.find(([m]) => m === r.mode)[1].toLowerCase()}</p></div>
                <button type="button" className="btn btn-secondary" onClick={() => { setFrom(r.from); setTo(r.to); setMode(r.mode); run(r.from, r.to, r.mode); window.scrollTo({ top: 0 }) }}>{L('Buka', 'Open')}</button>
                <DeleteButton onDelete={() => setSaved((l) => l.filter((x) => x.id !== r.id))} />
              </li>
            ))}
          </ul>
        </Section>
      )}
    </Page>
  )
}
