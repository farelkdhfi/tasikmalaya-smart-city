import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import EventForm from '../components/EventForm'
import { Dialog, Empty, Page, Section } from '../components/ui'
import { downloadIcs } from '../lib/files'
import { EVENT_TYPES, eventStart, FIXED_DAYS, toIcs, useEvents } from '../lib/events'
import { at, fullDate, isoDay, relative, useNow } from '../lib/format'
import { useScene } from '../lib/useScene'
import { toast } from '../lib/toast'

const monthName = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const pad = (n) => String(n).padStart(2, '0')

const SCENE = { markers: [{ id: 'alun', point: [-7.32618, 108.22426], label: 'Alun-Alun', tone: 'gold' }, { id: 'agung', point: [-7.32607, 108.21996], label: 'Masjid Agung' }], pulse: { point: [-7.32618, 108.22426], tone: 'gold' } }

export default function Agenda() {
  useScene(SCENE)
  const now = useNow()
  const today = isoDay(now)
  const { events, save, remove } = useEvents()
  const [month, setMonth] = useState(today.slice(0, 7))
  const [selected, setSelected] = useState(today)
  const [type, setType] = useState('semua')
  const [form, setForm] = useState(null)

  const shown = useMemo(() => events.filter((e) => type === 'semua' || e.type === type).sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)), [events, type])
  const [y, m] = month.split('-').map(Number)
  const lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate()
  const move = (n) => {
    const d = new Date(Date.UTC(y, m - 1 + n, 1))
    setMonth(`${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`)
  }
  const dayEvents = shown.filter((e) => e.date === selected)
  const holiday = FIXED_DAYS[selected.slice(5)]
  const upcoming = shown.filter((e) => eventStart(e) >= now)

  const row = (e, withDate) => (
    <li key={e.id}>
      <button type="button" onClick={() => setForm(e)} className="w-full py-3 text-left hover:text-brand">
        <span className="block font-medium">{e.title}</span>
        <span className="block text-[15px] text-muted">{withDate && `${fullDate(at(e.date))}, `}pukul {e.time.replace(':', '.')}{e.place && `, ${e.place}`}{withDate && ` (${relative(eventStart(e), now)})`}</span>
      </button>
    </li>
  )

  return (
    <Page title="Agenda" lead="Catat kegiatan dan kirim ke kalender HP supaya muncul pengingatnya."
      actions={<>
        {events.length > 0 && <button type="button" className="btn btn-secondary" onClick={() => downloadIcs('agenda-tasikmalaya.ics', events.map(toIcs))}>Kirim ke kalender</button>}
        <button type="button" className="btn btn-primary" onClick={() => setForm({ date: selected })}><Plus size={17} />Tambah kegiatan</button>
      </>}>
      <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1">
              <button type="button" className="btn-icon" onClick={() => move(-1)} aria-label="Bulan sebelumnya"><ChevronLeft size={20} /></button>
              <h2 className="min-w-40 text-center text-lg font-semibold">{monthName.format(new Date(Date.UTC(y, m - 1, 1)))}</h2>
              <button type="button" className="btn-icon" onClick={() => move(1)} aria-label="Bulan berikutnya"><ChevronRight size={20} /></button>
              <button type="button" className="btn btn-ghost" onClick={() => { setMonth(today.slice(0, 7)); setSelected(today) }}>Hari ini</button>
            </div>
            <select className="input w-auto!" aria-label="Saring jenis" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="semua">Semua jenis</option>{Object.entries(EVENT_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-7 text-center text-[15px] text-muted">{['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((d) => <span key={d} className="pb-2">{d}</span>)}</div>
          <div className="grid grid-cols-7 border-t border-l border-line">
            {Array.from({ length: Math.ceil((lead + count) / 7) * 7 }, (_, i) => {
              const n = i - lead + 1
              if (n < 1 || n > count) return <span key={i} className="border-r border-b border-line bg-wash" />
              const d = `${month}-${pad(n)}`
              const list = shown.filter((e) => e.date === d)
              const special = FIXED_DAYS[d.slice(5)]
              return (
                <button key={i} type="button" onClick={() => setSelected(d)} aria-pressed={d === selected}
                  aria-label={`${fullDate(at(d))}${special ? `, ${special}` : ''}, ${list.length} kegiatan`}
                  className={`relative min-h-14 border-r border-b border-line p-1 text-left align-top md:min-h-22 md:p-1.5 ${d === selected ? 'bg-brand-soft' : 'hover:bg-wash'}`}>
                  <span className={`grid size-7 place-items-center rounded-full text-[15px] ${d === today ? 'bg-gold font-semibold text-night' : special ? 'font-semibold text-danger' : ''}`}>{n}</span>
                  <span className="mt-0.5 hidden md:block">
                    {list.slice(0, 2).map((e) => <span key={e.id} className="block truncate text-[13px] text-brand">{e.title}</span>)}
                    {list.length > 2 && <span className="block text-[13px] text-muted">+{list.length - 2} lagi</span>}
                  </span>
                  {list.length > 0 && <span className="absolute right-1.5 bottom-1.5 size-2 rounded-full bg-brand md:hidden" />}
                </button>
              )
            })}
          </div>
          <p className="mt-3 text-sm text-muted">Tanggal merah yang ditandai hanya yang tanggalnya tetap setiap tahun, ditambah Hari Jadi Kota Tasikmalaya.</p>
        </div>
        <div className="space-y-10">
          <section>
            <h2 className="text-lg font-semibold">{fullDate(at(selected))}</h2>
            {holiday && <p className="mt-1 font-medium text-danger">{holiday}</p>}
            {dayEvents.length ? <ul className="mt-2 divide-y divide-line border-y border-line">{dayEvents.map((e) => row(e))}</ul>
              : <p className="mt-2 text-muted">Belum ada kegiatan. <button type="button" className="link" onClick={() => setForm({ date: selected })}>Tambah di tanggal ini</button></p>}
          </section>
          <Section title="Berikutnya">
            {upcoming.length ? <ul className="divide-y divide-line border-y border-line">{upcoming.slice(0, 6).map((e) => row(e, true))}</ul> : <Empty>Kegiatan yang akan datang muncul di sini.</Empty>}
          </Section>
        </div>
      </div>
      <Dialog open={form !== null} onClose={() => setForm(null)} title={form?.id ? 'Ubah kegiatan' : 'Tambah kegiatan'}>
        <EventForm value={form} onDelete={(id) => { remove(id); setForm(null); toast('Kegiatan dihapus') }}
          onSave={(e) => { if (save(e)) { setForm(null); setSelected(e.date); setMonth(e.date.slice(0, 7)); toast('Kegiatan disimpan') } }} />
      </Dialog>
    </Page>
  )
}
