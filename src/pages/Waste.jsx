import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Bars } from '../components/charts'
import ReportCenter from '../components/ReportCenter'
import { Badge, DeleteButton, Empty, Field, Page, Section, Stats } from '../components/ui'
import { ITEMS, WASTE } from '../data/waste'
import { downloadCsv, downloadIcs } from '../lib/files'
import { addDays, at, date, day, isoDay, num } from '../lib/format'
import { NONE } from '../lib/reports'
import { useScene } from '../lib/useScene'
import { uid, useStore } from '../lib/store'
import { toast } from '../lib/toast'

const CATS = ['sampah']
const SCENE = { green: true, markers: [{ id: 'situ', point: [-7.33415, 108.18711], label: 'Situ Gede', tone: 'ok' }] }
const PICKUP = { days: [], time: '06:00' }
const DAYS = [['MO', 'Senin'], ['TU', 'Selasa'], ['WE', 'Rabu'], ['TH', 'Kamis'], ['FR', 'Jumat'], ['SA', 'Sabtu'], ['SU', 'Minggu']]

export default function Waste() {
  useScene(SCENE)
  const [q, setQ] = useState('')
  const [log, setLog] = useStore('waste', NONE)
  const [pickup, setPickup] = useStore('pickup', PICKUP)
  const today = isoDay()

  const found = q.trim() ? ITEMS.filter((i) => i.name.toLowerCase().includes(q.trim().toLowerCase())) : ITEMS.filter((_, i) => i % 5 === 0)
  const month = log.filter((l) => l.date.slice(0, 7) === today.slice(0, 7))
  const total = month.reduce((n, l) => n + l.kg, 0)
  const recycled = month.filter((l) => !['residu', 'b3'].includes(l.type)).reduce((n, l) => n + l.kg, 0)
  const byType = useMemo(() => Object.entries(WASTE).map(([id, w]) => ({ label: w.label.split(' ')[0], value: +log.filter((l) => l.type === id).reduce((n, l) => n + l.kg, 0).toFixed(2) })), [log])
  const next = pickup.days.length ? Array.from({ length: 7 }, (_, i) => addDays(today, i)).find((d) => pickup.days.includes(DAYS[(at(d, '12:00').getUTCDay() + 6) % 7][0])) : null

  const add = (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    if (setLog((l) => [{ id: uid(), type: f.get('type'), kg: Number(f.get('kg')), date: f.get('date') }, ...l])) { e.currentTarget.elements.kg.value = ''; toast('Timbangan dicatat') }
  }
  const remind = () => downloadIcs('jadwal-sampah.ics', [{ id: 'angkut-sampah', title: 'Keluarkan sampah', start: at(next, pickup.time), end: at(next, pickup.time).getTime() + 9e5, rrule: `FREQ=WEEKLY;BYDAY=${pickup.days.join(',')}` }])

  return (
    <Page title="Sampah" lead="Cari cara membuang yang benar, catat hasil pilahan, dan ingat jadwal angkutnya.">
      <Section title="Ini sampah apa?">
        <div className="relative max-w-xl"><Search size={18} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" /><input type="search" className="input pl-10" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Misalnya baterai, kardus, popok" aria-label="Cari jenis sampah" /></div>
        {found.length ? (
          <ul className="mt-5 divide-y divide-line border-y border-line">
            {found.map((i) => <li key={i.name} className="grid gap-x-6 gap-y-1 py-3 md:grid-cols-[12rem_9rem_1fr] md:items-center"><span className="font-medium">{i.name}</span><span><Badge tone={i.type === 'b3' ? 'danger' : i.type === 'residu' ? 'neutral' : 'ok'}>{WASTE[i.type].label}</Badge></span><span className="text-[15px] text-muted">{WASTE[i.type].how}</span></li>)}
          </ul>
        ) : <p className="mt-5 text-muted">"{q}" belum ada di daftar. Kalau mudah membusuk, masukkan ke organik. Kalau mengandung bahan kimia atau listrik, perlakukan sebagai B3.</p>}
      </Section>
      <Section title="Catatan timbangan" action={log.length > 0 && <button type="button" className="btn btn-ghost" onClick={() => downloadCsv('catatan-sampah.csv', ['Tanggal', 'Jenis', 'Kilogram'], log.map((l) => [l.date, WASTE[l.type].label, l.kg]))}>Unduh CSV</button>}>
        <form onSubmit={add} className="mb-8 grid items-end gap-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
          <Field label="Jenis"><select name="type" className="input">{Object.entries(WASTE).map(([k, w]) => <option key={k} value={k}>{w.label}</option>)}</select></Field>
          <Field label="Berat (kg)"><input name="kg" type="number" step="0.05" min="0.05" max="1000" required className="input" /></Field>
          <Field label="Tanggal"><input name="date" type="date" required defaultValue={today} max={today} className="input" /></Field>
          <button className="btn btn-primary">Catat</button>
        </form>
        {log.length ? (
          <div className="space-y-8">
            <Stats items={[['Bulan ini', `${num(total, 1)} kg`], ['Bisa diolah lagi', total ? `${Math.round((recycled / total) * 100)}%` : '0%', `${num(recycled, 1)} kg`], ['Total catatan', log.length]]} />
            <div className="grid gap-8 lg:grid-cols-2">
              <div><h3 className="mb-3 font-medium">Berat per jenis, semua waktu</h3><Bars data={byType} unit="kg" label="Grafik berat sampah per jenis" /></div>
              <ul className="max-h-64 divide-y divide-line self-start overflow-y-auto border-y border-line text-[15px]">{log.map((l) => <li key={l.id} className="flex items-center gap-3"><span className="font-medium">{num(l.kg, 2)} kg {WASTE[l.type].label.toLowerCase()}</span><span className="ml-auto text-muted">{date(at(l.date))}</span><DeleteButton onDelete={() => setLog((x) => x.filter((y) => y.id !== l.id))} /></li>)}</ul>
            </div>
          </div>
        ) : <Empty>Timbang sampah yang sudah dipilah sebelum disetor. Setelah beberapa catatan, kamu bisa melihat jenis mana yang paling banyak.</Empty>}
      </Section>
      <Section title="Jadwal angkut di rumahmu" note={next ? `Berikutnya ${next === today ? 'hari ini' : day(at(next))} pukul ${pickup.time.replace(':', '.')}.` : 'Pilih hari sesuai jadwal RT atau RW kamu.'}
        action={next && <button type="button" className="btn btn-secondary" onClick={remind}>Pasang pengingat</button>}>
        <div className="flex flex-wrap items-center gap-2">
          {DAYS.map(([k, n]) => <button key={k} type="button" aria-pressed={pickup.days.includes(k)} onClick={() => setPickup((p) => ({ ...p, days: DAYS.map(([d]) => d).filter((d) => (d === k ? !p.days.includes(d) : p.days.includes(d))) }))} className={`btn ${pickup.days.includes(k) ? 'btn-primary' : 'btn-secondary'}`}>{n}</button>)}
          <input type="time" aria-label="Jam angkut" className="input w-auto!" value={pickup.time} onChange={(e) => e.target.value && setPickup({ ...pickup, time: e.target.value })} />
        </div>
      </Section>
      <ReportCenter categories={CATS} title="Laporan sampah" />
    </Page>
  )
}
