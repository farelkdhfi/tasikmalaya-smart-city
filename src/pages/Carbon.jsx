import { useMemo, useState } from 'react'
import { Bars } from '../components/charts'
import { CheckRow, DeleteButton, Empty, Field, Page, Section, Stats } from '../components/ui'
import { ECO } from '../data/checklists'
import { addDays, at, isoDay, num } from '../lib/format'
import { NONE } from '../lib/reports'
import { useScene } from '../lib/useScene'
import { useStore } from '../lib/store'
import { toast } from '../lib/toast'

// Kilogram CO2 per satuan. Listrik: jaringan Jawa-Madura-Bali. Bensin dan LPG: faktor pembakaran IPCC, dibulatkan.
const FACTORS = [
  { id: 'kwh', label: 'Listrik', unit: 'kWh', factor: 0.87, hint: 'Lihat tagihan atau riwayat token PLN' },
  { id: 'fuel', label: 'Bensin', unit: 'liter', factor: 2.3, hint: 'Semua kendaraan di rumah' },
  { id: 'lpg', label: 'LPG', unit: 'kg', factor: 3, hint: 'Satu tabung melon berisi 3 kg' },
]
const DAILY = {}
const SCENE = { green: true, markers: [{ id: 'situ', point: [-7.33415, 108.18711], label: 'Situ Gede', tone: 'ok' }] }
const monthName = new Intl.DateTimeFormat('id-ID', { month: 'short', year: '2-digit', timeZone: 'UTC' })
const fullMonth = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const label = (m) => monthName.format(new Date(`${m}-01T00:00:00Z`))
const sum = (v) => FACTORS.reduce((n, f) => n + (Number(v[f.id]) || 0) * f.factor, 0)

export default function Carbon() {
  useScene(SCENE)
  const today = isoDay()
  const [log, setLog] = useStore('carbon', NONE)
  const [habits, setHabits] = useStore('eco', DAILY)
  const [month, setMonth] = useState(today.slice(0, 7))
  const [y, mo] = today.split('-').map(Number)
  const months = Array.from({ length: 24 }, (_, i) => new Date(Date.UTC(y, mo - 1 - i, 1)).toISOString().slice(0, 7))
  const saved = log.find((l) => l.month === month)
  const [draft, setDraft] = useState({})
  const value = { ...saved, ...draft }
  const total = sum(value)
  const people = Number(value.people ?? log[0]?.people ?? 4) || 1
  const chart = useMemo(() => [...log].sort((a, b) => a.month.localeCompare(b.month)).slice(-12).map((l) => ({ label: label(l.month), value: Math.round(sum(l)) })), [log])
  const biggest = FACTORS.map((f) => ({ ...f, kg: (Number(value[f.id]) || 0) * f.factor })).sort((a, b) => b.kg - a.kg)[0]

  const done = habits[today] ?? NONE
  const full = (d) => (habits[d]?.length ?? 0) >= 3
  let streak = 0
  for (let d = full(today) ? today : addDays(today, -1); full(d); d = addDays(d, -1)) streak++

  const save = (e) => {
    e.preventDefault()
    const entry = { month, people, ...Object.fromEntries(FACTORS.map((f) => [f.id, Number(value[f.id]) || 0])) }
    if (setLog((l) => [entry, ...l.filter((x) => x.month !== month)].sort((a, b) => b.month.localeCompare(a.month)))) { setDraft({}); toast('Pemakaian disimpan') }
  }

  return (
    <Page title="Jejak karbon" lead="Hitung emisi rumah tangga per bulan dan lihat perubahannya.">
      <div className="grid gap-12 lg:grid-cols-[22rem_1fr]">
        <form onSubmit={save} className="space-y-4">
          <Field label="Bulan"><select className="input" value={month} onChange={(e) => { setMonth(e.target.value); setDraft({}) }}>{months.map((m) => <option key={m} value={m}>{fullMonth.format(new Date(`${m}-01T00:00:00Z`))}</option>)}</select></Field>
          {FACTORS.map((f) => <Field key={f.id} label={`${f.label} (${f.unit})`} hint={f.hint}><input type="number" min="0" step="0.1" className="input" value={value[f.id] ?? ''} onChange={(e) => setDraft({ ...draft, [f.id]: e.target.value })} /></Field>)}
          <Field label="Jumlah penghuni"><input type="number" min="1" max="30" className="input" value={value.people ?? people} onChange={(e) => setDraft({ ...draft, people: e.target.value })} /></Field>
          <button className="btn btn-primary w-full" disabled={!total}>Simpan bulan ini</button>
        </form>
        <div className="space-y-8">
          <Stats items={[['Emisi rumah', `${num(total)} kg`, 'CO₂ bulan ini'], ['Per orang', `${num(total / people)} kg`], ['Penyumbang terbesar', total ? biggest.label : '-', total ? `${Math.round((biggest.kg / total) * 100)}% dari total` : undefined]]} />
          {chart.length ? <div><h2 className="mb-3 text-xl font-semibold">Riwayat</h2><Bars data={chart} unit="kg CO₂" height={240} label="Grafik emisi per bulan" />
            <ul className="mt-3 divide-y divide-line border-y border-line text-[15px]">{log.map((l) => <li key={l.month} className="flex items-center justify-between"><span>{label(l.month)}: <strong className="font-semibold">{num(sum(l))} kg</strong></span><DeleteButton onDelete={() => setLog((x) => x.filter((y) => y.month !== l.month))} /></li>)}</ul></div>
            : <Empty>Isi pemakaian bulan ini lalu simpan. Grafik bertambah setiap bulan yang kamu catat.</Empty>}
          <p className="text-sm text-muted">Perkiraan. Faktor yang dipakai: {FACTORS.map((f) => `${f.id === 'lpg' ? f.label : f.label.toLowerCase()} ${num(f.factor, 2)} kg CO₂ per ${f.unit}`).join(', ')}.</p>
        </div>
      </div>
      <Section title="Kebiasaan hari ini" note={streak ? `Sudah ${streak} hari berturut-turut melakukan minimal 3 kebiasaan.` : 'Lakukan minimal 3 kebiasaan setiap hari untuk memulai hitungan beruntun.'}>
        <ul className="gap-x-12 md:columns-2">{ECO.map((i) => <CheckRow key={i.id} checked={done.includes(i.id)} onChange={() => setHabits((h) => { const l = h[today] ?? []; return { ...h, [today]: l.includes(i.id) ? l.filter((x) => x !== i.id) : [...l, i.id] } })}>{i.text}</CheckRow>)}</ul>
        <ol className="mt-6 flex gap-2" aria-label="14 hari terakhir">
          {Array.from({ length: 14 }, (_, i) => addDays(today, i - 13)).map((d) => {
            const n = habits[d]?.length ?? 0
            return <li key={d} className="flex-1 text-center"><span title={`${n} kebiasaan`} className={`block h-9 rounded-md ${n >= 3 ? 'bg-brand' : n ? 'bg-brand/35' : 'bg-line'}`} /><span className="mt-1 block text-[13px] text-muted">{Number(at(d, '12:00').toISOString().slice(8, 10))}</span><span className="sr-only">{n} kebiasaan</span></li>
          })}
        </ol>
      </Section>
    </Page>
  )
}
