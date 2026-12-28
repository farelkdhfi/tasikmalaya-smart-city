import { Plus, Printer } from 'lucide-react'
import { useMemo, useState } from 'react'
import CallList from '../components/CallList'
import { Lines } from '../components/charts'
import EventForm from '../components/EventForm'
import Nearby from '../components/Nearby'
import PrintSheet from '../components/PrintSheet'
import { CheckRow, DeleteButton, Dialog, Empty, Field, Page, Section } from '../components/ui'
import { HOSPITALS } from '../data/places'
import { eventStart, toIcs, useEvents } from '../lib/events'
import { downloadCsv, downloadIcs } from '../lib/files'
import { at, dateShort, dateTime, fullDate, isoDay, time, useNow } from '../lib/format'
import { printSheet } from '../lib/print'
import { NONE } from '../lib/reports'
import { uid, useStore } from '../lib/store'
import { toast } from '../lib/toast'

const CARD = { name: '', birth: '', blood: '', allergy: '', illness: '', contact: '' }
const TAKEN = {}
const SIGNS = ['Nyeri dada yang menekan atau menjalar', 'Sesak napas berat', 'Wajah mencong, lengan lemah sebelah, atau bicara pelo', 'Pingsan atau sulit dibangunkan', 'Kejang', 'Perdarahan yang tidak berhenti']

export default function Health() {
  const now = useNow()
  const today = isoDay(now)
  const { events, save, remove } = useEvents()
  const [meds, setMeds] = useStore('meds', NONE)
  const [taken, setTaken] = useStore('meds:taken', TAKEN)
  const [vitals, setVitals] = useStore('vitals', NONE)
  const [card, setCard] = useStore('health', CARD)
  const [visit, setVisit] = useState(null)
  const [medForm, setMedForm] = useState(false)

  const visits = events.filter((e) => e.type === 'kesehatan' && eventStart(e) >= now - 36e5).sort((a, b) => eventStart(a) - eventStart(b))
  const doses = meds.flatMap((m) => m.times.map((t) => ({ key: `${m.id}@${t}`, t, m }))).sort((a, b) => a.t.localeCompare(b.t))
  const doneToday = taken[today] ?? NONE
  const chart = useMemo(() => [...vitals].sort((a, b) => a.at - b.at).map((v) => ({ ...v, label: dateShort(v.at) })), [vitals])

  const toggleDose = (key) => setTaken((all) => {
    const list = all[today] ?? []
    // Simpan 30 hari terakhir saja.
    const recent = Object.fromEntries(Object.entries(all).sort().slice(-30))
    return { ...recent, [today]: list.includes(key) ? list.filter((k) => k !== key) : [...list, key] }
  })
  const addMed = (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const times = [...new Set(f.getAll('time').filter(Boolean))].sort()
    if (setMeds((l) => [...l, { id: uid(), name: f.get('name').trim(), dose: f.get('dose').trim(), times }])) { setMedForm(false); toast('Obat disimpan') }
  }
  const addVital = (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const sys = Number(f.get('sys')); const dia = Number(f.get('dia'))
    if (dia >= sys) return toast('Angka atas harus lebih besar dari angka bawah.', 'danger')
    if (setVitals((l) => [{ id: uid(), at: Date.now(), sys, dia, pulse: Number(f.get('pulse')) || null }, ...l])) { e.currentTarget.reset(); toast('Catatan disimpan') }
  }
  const medIcs = () => downloadIcs('jadwal-obat.ics', doses.map((d) => ({ id: d.key.replace(/[@:]/g, '-'), title: `Minum ${d.m.name}`, note: d.m.dose, start: at(today, d.t), end: at(today, d.t).getTime() + 9e5, rrule: 'FREQ=DAILY' })))
  const field = (k, label, props) => <Field label={label}><input className="input" value={card[k]} onChange={(e) => setCard({ ...card, [k]: e.target.value })} {...props} /></Field>

  return (
    <Page title="Kesehatan" lead="Janji temu, jadwal obat, dan catatan kesehatan yang hanya tersimpan di browser ini.">
      <div className="grid gap-12 lg:grid-cols-2">
        <Section title="Obat hari ini" action={<div className="flex gap-1">{doses.length > 0 && <button type="button" className="btn btn-ghost" onClick={medIcs}>Pasang pengingat</button>}<button type="button" className="btn btn-secondary" onClick={() => setMedForm(true)}><Plus size={17} />Tambah obat</button></div>}>
          {doses.length ? (
            <>
              <ul className="divide-y divide-line border-y border-line">
                {doses.map((d) => <CheckRow key={d.key} checked={doneToday.includes(d.key)} onChange={() => toggleDose(d.key)}><span className="font-medium">{d.t.replace(':', '.')} {d.m.name}</span>{d.m.dose && <span className="block text-[15px] text-muted">{d.m.dose}</span>}</CheckRow>)}
              </ul>
              <details className="mt-3 text-[15px]"><summary className="cursor-pointer text-muted">Kelola daftar obat</summary>
                <ul className="mt-1">{meds.map((m) => <li key={m.id} className="flex items-center justify-between"><span>{m.name}</span><DeleteButton onDelete={() => setMeds((l) => l.filter((x) => x.id !== m.id))} /></li>)}</ul>
              </details>
            </>
          ) : <Empty>Catat obat dari resep dokter beserta jam minumnya, lalu centang setiap kali diminum.</Empty>}
        </Section>
        <Section title="Janji temu" action={<button type="button" className="btn btn-secondary" onClick={() => setVisit({})}><Plus size={17} />Tambah janji</button>}>
          {visits.length ? (
            <ul className="divide-y divide-line border-y border-line">
              {visits.map((v) => (
                <li key={v.id} className="flex items-center justify-between gap-3 py-3">
                  <button type="button" className="text-left hover:text-brand" onClick={() => setVisit(v)}><span className="block font-medium">{v.title}</span><span className="block text-[15px] text-muted">{fullDate(at(v.date))}, {v.time.replace(':', '.')}{v.place && `, ${v.place}`}</span></button>
                  <button type="button" className="btn btn-ghost" onClick={() => downloadIcs('janji-temu.ics', [toIcs(v)])}>Ke kalender</button>
                </li>
              ))}
            </ul>
          ) : <Empty>Janji yang kamu simpan juga muncul di Agenda. Pendaftarannya tetap lewat rumah sakit atau aplikasi Mobile JKN.</Empty>}
        </Section>
      </div>

      <Section title="Tekanan darah" action={vitals.length > 0 && <button type="button" className="btn btn-ghost" onClick={() => downloadCsv('tekanan-darah.csv', ['Waktu', 'Sistolik', 'Diastolik', 'Nadi'], vitals.map((v) => [dateTime(v.at), v.sys, v.dia, v.pulse]))}>Unduh CSV untuk dokter</button>}>
        <div className="grid gap-8 lg:grid-cols-[18rem_1fr]">
          <form onSubmit={addVital} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Angka atas"><input name="sys" type="number" min={60} max={260} required className="input" placeholder="120" /></Field>
              <Field label="Angka bawah"><input name="dia" type="number" min={30} max={160} required className="input" placeholder="80" /></Field>
            </div>
            <Field label="Nadi per menit"><input name="pulse" type="number" min={30} max={220} className="input" /></Field>
            <button className="btn btn-primary w-full">Simpan</button>
            <p className="text-sm text-muted">Menurut American Heart Association, tensi di atas 180/120 disertai nyeri dada, sesak, atau gangguan saraf adalah keadaan darurat. Telepon 119 atau 112.</p>
          </form>
          <div>
            {chart.length > 1 && <Lines data={chart} unit="mmHg" height={220} label="Grafik tekanan darah" lines={[{ key: 'sys', name: 'Angka atas', color: '#3987e5', dots: true }, { key: 'dia', name: 'Angka bawah', color: '#c98500', dots: true }]} />}
            {vitals.length ? (
              <ul className="mt-4 max-h-56 divide-y divide-line overflow-y-auto border-y border-line text-[15px]">
                {vitals.map((v) => <li key={v.id} className="flex items-center justify-between gap-3"><span><strong className="font-semibold">{v.sys}/{v.dia}</strong>{v.pulse && `, nadi ${v.pulse}`}</span><span className="ml-auto text-muted">{dateShort(v.at)}, {time(v.at)}</span><DeleteButton onDelete={() => setVitals((l) => l.filter((x) => x.id !== v.id))} /></li>)}
              </ul>
            ) : <Empty>Grafik muncul setelah ada dua catatan. Ukur di jam yang sama setiap hari supaya mudah dibandingkan.</Empty>}
          </div>
        </div>
      </Section>

      <Section title="Kartu kesehatan" note="Tersimpan otomatis. Cetak dan simpan di dompet untuk keadaan darurat." action={<button type="button" className="btn btn-secondary" disabled={!card.name.trim()} onClick={printSheet}><Printer size={17} />Cetak kartu</button>}>
        <div className="grid gap-4 md:grid-cols-3">
          {field('name', 'Nama')}
          {field('birth', 'Tanggal lahir', { type: 'date', max: today })}
          <Field label="Golongan darah"><select className="input" value={card.blood} onChange={(e) => setCard({ ...card, blood: e.target.value })}><option value="">Belum tahu</option>{['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((b) => <option key={b}>{b}</option>)}</select></Field>
          {field('allergy', 'Alergi')}
          {field('illness', 'Penyakit dan obat rutin')}
          {field('contact', 'Kontak darurat', { placeholder: 'Nama dan nomor HP' })}
        </div>
      </Section>

      <Section title="Tanda gawat darurat" note="Kalau ada salah satu tanda ini, jangan menunggu. Telepon sekarang.">
        <ul className="mb-5 grid list-disc gap-x-10 gap-y-1 pl-5 md:grid-cols-2">{SIGNS.map((s) => <li key={s}>{s}</li>)}</ul>
        <CallList ids={['medis', 'gece']} />
      </Section>
      <Nearby title="Rumah sakit" places={HOSPITALS} tone="danger" moreQuery="puskesmas Tasikmalaya" />

      <Dialog open={visit !== null} onClose={() => setVisit(null)} title={visit?.id ? 'Ubah janji temu' : 'Tambah janji temu'}>
        <EventForm value={{ ...visit, type: 'kesehatan' }} lockType="kesehatan" onDelete={(id) => { remove(id); setVisit(null); toast('Janji dihapus') }} onSave={(e) => { if (save(e)) { setVisit(null); toast('Janji disimpan') } }} />
      </Dialog>
      <Dialog open={medForm} onClose={() => setMedForm(false)} title="Tambah obat">
        <form onSubmit={addMed} className="space-y-4">
          <Field label="Nama obat"><input name="name" className="input" required pattern=".*\S.*" title="Tulis nama obat" /></Field>
          <Field label="Aturan pakai" hint="Salin persis dari label resep."><input name="dose" className="input" placeholder="1 tablet sesudah makan" /></Field>
          <div className="grid grid-cols-3 gap-3">{[0, 1, 2].map((i) => <Field key={i} label={`Jam ${i + 1}`}><input name="time" type="time" className="input" required={i === 0} defaultValue={i === 0 ? '07:00' : ''} /></Field>)}</div>
          <button className="btn btn-primary w-full">Simpan obat</button>
        </form>
      </Dialog>
      <PrintSheet>
        <div className="border border-black p-6">
          <p className="text-[18pt] font-semibold">{card.name}</p>
          {[['Tanggal lahir', card.birth && fullDate(at(card.birth))], ['Golongan darah', card.blood], ['Alergi', card.allergy], ['Penyakit dan obat rutin', card.illness], ['Kontak darurat', card.contact], ['Obat terjadwal', meds.map((m) => m.name).join(', ')]].map(([k, v]) => <p key={k}>{k}: {v || '-'}</p>)}
        </div>
      </PrintSheet>
    </Page>
  )
}
