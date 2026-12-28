import { useMemo, useState } from 'react'
import { Bars } from '../components/charts'
import { CheckRow, DeleteButton, Empty, Field, Page, Section, Stats } from '../components/ui'
import { ECO } from '../data/checklists'
import { addDays, at, dateFormat, isoDay, num } from '../lib/format'
import { NONE } from '../lib/reports'
import { useScene } from '../lib/useScene'
import { useStore } from '../lib/store'
import { toast } from '../lib/toast'
import { B, L, live } from '../lib/lang'

// Kilogram CO2 per satuan. Listrik: jaringan Jawa-Madura-Bali. Bensin dan LPG: faktor pembakaran IPCC, dibulatkan.
const FACTORS = live([
  { id: 'kwh', label: B('Listrik', 'Electricity'), unit: 'kWh', factor: 0.87, hint: B('Lihat tagihan atau riwayat token PLN', 'See your PLN bill or token history') },
  { id: 'fuel', label: B('Bensin', 'Petrol'), unit: B('liter', 'litres'), factor: 2.3, hint: B('Semua kendaraan di rumah', 'All vehicles in the household') },
  { id: 'lpg', label: 'LPG', unit: 'kg', factor: 3, hint: B('Satu tabung melon berisi 3 kg', 'One small green cylinder holds 3 kg') },
])
const DAILY = {}
const SCENE = { green: true, markers: [{ id: 'situ', point: [-7.33415, 108.18711], label: 'Situ Gede', tone: 'ok' }] }
const monthName = dateFormat({ month: 'short', year: '2-digit', timeZone: 'UTC' })
const fullMonth = dateFormat({ month: 'long', year: 'numeric', timeZone: 'UTC' })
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
    if (setLog((l) => [entry, ...l.filter((x) => x.month !== month)].sort((a, b) => b.month.localeCompare(a.month)))) { setDraft({}); toast(L('Pemakaian disimpan', 'Usage saved')) }
  }

  return (
    <Page title={L('Jejak karbon', 'Carbon footprint')} lead={L('Hitung emisi rumah tangga per bulan dan lihat perubahannya.', 'Work out your household emissions each month and see how they change.')}>
      <div className="grid gap-12 lg:grid-cols-[22rem_1fr]">
        <form onSubmit={save} className="space-y-4">
          <Field label={L('Bulan', 'Month')}><select className="input" value={month} onChange={(e) => { setMonth(e.target.value); setDraft({}) }}>{months.map((m) => <option key={m} value={m}>{fullMonth.format(new Date(`${m}-01T00:00:00Z`))}</option>)}</select></Field>
          {FACTORS.map((f) => <Field key={f.id} label={`${f.label} (${f.unit})`} hint={f.hint}><input type="number" min="0" step="0.1" className="input" value={value[f.id] ?? ''} onChange={(e) => setDraft({ ...draft, [f.id]: e.target.value })} /></Field>)}
          <Field label={L('Jumlah penghuni', 'People in the household')}><input type="number" min="1" max="30" className="input" value={value.people ?? people} onChange={(e) => setDraft({ ...draft, people: e.target.value })} /></Field>
          <button className="btn btn-primary w-full" disabled={!total}>{L('Simpan bulan ini', 'Save this month')}</button>
        </form>
        <div className="space-y-8">
          <Stats items={[[L('Emisi rumah', 'Household emissions'), `${num(total)} kg`, L('CO₂ bulan ini', 'CO₂ this month')], [L('Per orang', 'Per person'), `${num(total / people)} kg`], [L('Penyumbang terbesar', 'Biggest source'), total ? biggest.label : '-', total ? L(`${Math.round((biggest.kg / total) * 100)}% dari total`, `${Math.round((biggest.kg / total) * 100)}% of the total`) : undefined]]} />
          {chart.length ? <div><h2 className="mb-3 text-xl font-semibold">{L('Riwayat', 'History')}</h2><Bars data={chart} unit="kg CO₂" height={240} label={L('Grafik emisi per bulan', 'Chart of monthly emissions')} />
            <ul className="mt-3 divide-y divide-line border-y border-line text-[15px]">{log.map((l) => <li key={l.month} className="flex items-center justify-between"><span>{label(l.month)}: <strong className="font-semibold">{num(sum(l))} kg</strong></span><DeleteButton onDelete={() => setLog((x) => x.filter((y) => y.month !== l.month))} /></li>)}</ul></div>
            : <Empty>{L('Isi pemakaian bulan ini lalu simpan. Grafik bertambah setiap bulan yang kamu catat.', 'Enter this month\'s usage and save it. The chart grows with every month you record.')}</Empty>}
          <p className="text-sm text-muted">{L('Perkiraan. Faktor yang dipakai: ', 'An estimate. Factors used: ')}{FACTORS.map((f) => L(`${f.id === 'lpg' ? f.label : f.label.toLowerCase()} ${num(f.factor, 2)} kg CO₂ per ${f.unit}`, `${f.id === 'lpg' ? f.label : f.label.toLowerCase()} ${num(f.factor, 2)} kg CO₂ per ${f.unit}`)).join(', ')}.</p>
        </div>
      </div>
      <Section title={L('Kebiasaan hari ini', 'Today\'s habits')} note={streak ? L(`Sudah ${streak} hari berturut-turut melakukan minimal 3 kebiasaan.`, `${streak} days in a row with at least 3 habits.`) : L('Lakukan minimal 3 kebiasaan setiap hari untuk memulai hitungan beruntun.', 'Do at least 3 habits a day to start a streak.')}>
        <ul className="gap-x-12 md:columns-2">{ECO.map((i) => <CheckRow key={i.id} checked={done.includes(i.id)} onChange={() => setHabits((h) => { const l = h[today] ?? []; return { ...h, [today]: l.includes(i.id) ? l.filter((x) => x !== i.id) : [...l, i.id] } })}>{i.text}</CheckRow>)}</ul>
        <ol className="mt-6 flex gap-2" aria-label={L('14 hari terakhir', 'Last 14 days')}>
          {Array.from({ length: 14 }, (_, i) => addDays(today, i - 13)).map((d) => {
            const n = habits[d]?.length ?? 0
            return <li key={d} className="flex-1 text-center"><span title={L(`${n} kebiasaan`, `${n} habits`)} className={`block h-9 rounded-md ${n >= 3 ? 'bg-brand' : n ? 'bg-brand/35' : 'bg-line'}`} /><span className="mt-1 block text-[13px] text-muted">{Number(at(d, '12:00').toISOString().slice(8, 10))}</span><span className="sr-only">{n}{L(' kebiasaan', ' habits')}</span></li>
          })}
        </ol>
      </Section>
    </Page>
  )
}
