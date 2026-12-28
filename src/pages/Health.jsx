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
import { at, clock, dateShort, dateTime, fullDate, isoDay, time, useNow } from '../lib/format'
import { printSheet } from '../lib/print'
import { NONE } from '../lib/reports'
import { uid, useStore } from '../lib/store'
import { toast } from '../lib/toast'
import { B, L, live } from '../lib/lang'

const CARD = { name: '', birth: '', blood: '', allergy: '', illness: '', contact: '' }
const TAKEN = {}
const SIGNS = live([B('Nyeri dada yang menekan atau menjalar', 'Pressing or spreading chest pain'), B('Sesak napas berat', 'Severe shortness of breath'), B('Wajah mencong, lengan lemah sebelah, atau bicara pelo', 'Drooping face, one weak arm or slurred speech'), B('Pingsan atau sulit dibangunkan', 'Fainting or hard to wake'), B('Kejang', 'Seizures'), B('Perdarahan yang tidak berhenti', 'Bleeding that will not stop')])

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
    if (setMeds((l) => [...l, { id: uid(), name: f.get('name').trim(), dose: f.get('dose').trim(), times }])) { setMedForm(false); toast(L('Obat disimpan', 'Medicine saved')) }
  }
  const addVital = (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const sys = Number(f.get('sys')); const dia = Number(f.get('dia'))
    if (dia >= sys) return toast(L('Angka atas harus lebih besar dari angka bawah.', 'The top number must be higher than the bottom number.'), 'danger')
    if (setVitals((l) => [{ id: uid(), at: Date.now(), sys, dia, pulse: Number(f.get('pulse')) || null }, ...l])) { e.currentTarget.reset(); toast(L('Catatan disimpan', 'Reading saved')) }
  }
  const medIcs = () => downloadIcs('jadwal-obat.ics', doses.map((d) => ({ id: d.key.replace(/[@:]/g, '-'), title: L(`Minum ${d.m.name}`, `Take ${d.m.name}`), note: d.m.dose, start: at(today, d.t), end: at(today, d.t).getTime() + 9e5, rrule: 'FREQ=DAILY' })))
  const field = (k, label, props) => <Field label={label}><input className="input" value={card[k]} onChange={(e) => setCard({ ...card, [k]: e.target.value })} {...props} /></Field>

  return (
    <Page title={L('Kesehatan', 'Health')} lead={L('Janji temu, jadwal obat, dan catatan kesehatan yang hanya tersimpan di browser ini.', 'Appointments, a medicine schedule and health notes kept only in this browser.')}>
      <div className="grid gap-12 lg:grid-cols-2">
        <Section title={L('Obat hari ini', 'Medicine today')} action={<div className="flex gap-1">{doses.length > 0 && <button type="button" className="btn btn-ghost" onClick={medIcs}>{L('Pasang pengingat', 'Set reminders')}</button>}<button type="button" className="btn btn-secondary" onClick={() => setMedForm(true)}><Plus size={17} />{L('Tambah obat', 'Add medicine')}</button></div>}>
          {doses.length ? (
            <>
              <ul className="divide-y divide-line border-y border-line">
                {doses.map((d) => <CheckRow key={d.key} checked={doneToday.includes(d.key)} onChange={() => toggleDose(d.key)}><span className="font-medium">{clock(d.t)} {d.m.name}</span>{d.m.dose && <span className="block text-[15px] text-muted">{d.m.dose}</span>}</CheckRow>)}
              </ul>
              <details className="mt-3 text-[15px]"><summary className="cursor-pointer text-muted">{L('Kelola daftar obat', 'Manage medicine list')}</summary>
                <ul className="mt-1">{meds.map((m) => <li key={m.id} className="flex items-center justify-between"><span>{m.name}</span><DeleteButton onDelete={() => setMeds((l) => l.filter((x) => x.id !== m.id))} /></li>)}</ul>
              </details>
            </>
          ) : <Empty>{L('Catat obat dari resep dokter beserta jam minumnya, lalu centang setiap kali diminum.', 'Add prescribed medicine with its times, then tick it off each time you take it.')}</Empty>}
        </Section>
        <Section title={L('Janji temu', 'Appointments')} action={<button type="button" className="btn btn-secondary" onClick={() => setVisit({})}><Plus size={17} />{L('Tambah janji', 'Add appointment')}</button>}>
          {visits.length ? (
            <ul className="divide-y divide-line border-y border-line">
              {visits.map((v) => (
                <li key={v.id} className="flex items-center justify-between gap-3 py-3">
                  <button type="button" className="text-left hover:text-brand" onClick={() => setVisit(v)}><span className="block font-medium">{v.title}</span><span className="block text-[15px] text-muted">{fullDate(at(v.date))}, {clock(v.time)}{v.place && `, ${v.place}`}</span></button>
                  <button type="button" className="btn btn-ghost" onClick={() => downloadIcs('janji-temu.ics', [toIcs(v)])}>{L('Ke kalender', 'To calendar')}</button>
                </li>
              ))}
            </ul>
          ) : <Empty>{L('Janji yang kamu simpan juga muncul di Agenda. Pendaftarannya tetap lewat rumah sakit atau aplikasi Mobile JKN.', 'Appointments you save also appear in the calendar. Booking still goes through the hospital or the Mobile JKN app.')}</Empty>}
        </Section>
      </div>

      <Section title={L('Tekanan darah', 'Blood pressure')} action={vitals.length > 0 && <button type="button" className="btn btn-ghost" onClick={() => downloadCsv('tekanan-darah.csv', [L('Waktu', 'Time'), L('Sistolik', 'Systolic'), L('Diastolik', 'Diastolic'), L('Nadi', 'Pulse')], vitals.map((v) => [dateTime(v.at), v.sys, v.dia, v.pulse]))}>{L('Unduh CSV untuk dokter', 'Download CSV for your doctor')}</button>}>
        <div className="grid gap-8 lg:grid-cols-[18rem_1fr]">
          <form onSubmit={addVital} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Field label={L('Angka atas', 'Top number')}><input name="sys" type="number" min={60} max={260} required className="input" placeholder="120" /></Field>
              <Field label={L('Angka bawah', 'Bottom number')}><input name="dia" type="number" min={30} max={160} required className="input" placeholder="80" /></Field>
            </div>
            <Field label={L('Nadi per menit', 'Pulse per minute')}><input name="pulse" type="number" min={30} max={220} className="input" /></Field>
            <button className="btn btn-primary w-full">{L('Simpan', 'Save')}</button>
            <p className="text-sm text-muted">{L('Menurut American Heart Association, tensi di atas 180/120 disertai nyeri dada, sesak, atau gangguan saraf adalah keadaan darurat. Telepon 119 atau 112.', 'According to the American Heart Association, a reading above 180/120 with chest pain, shortness of breath or neurological symptoms is an emergency. Call 119 or 112.')}</p>
          </form>
          <div>
            {chart.length > 1 && <Lines data={chart} unit="mmHg" height={220} label={L('Grafik tekanan darah', 'Blood pressure chart')} lines={[{ key: 'sys', name: L('Angka atas', 'Top number'), color: '#c98500', dots: true }, { key: 'dia', name: L('Angka bawah', 'Bottom number'), color: '#3987e5', dots: true }]} />}
            {vitals.length ? (
              <ul className="mt-4 max-h-56 divide-y divide-line overflow-y-auto border-y border-line text-[15px]">
                {vitals.map((v) => <li key={v.id} className="flex items-center justify-between gap-3"><span><strong className="font-semibold">{v.sys}/{v.dia}</strong>{v.pulse && L(`, nadi ${v.pulse}`, `, pulse ${v.pulse}`)}</span><span className="ml-auto text-muted">{dateShort(v.at)}, {time(v.at)}</span><DeleteButton onDelete={() => setVitals((l) => l.filter((x) => x.id !== v.id))} /></li>)}
              </ul>
            ) : <Empty>{L('Grafik muncul setelah ada dua catatan. Ukur di jam yang sama setiap hari supaya mudah dibandingkan.', 'The chart appears after two readings. Measure at the same time each day so they are easy to compare.')}</Empty>}
          </div>
        </div>
      </Section>

      <Section title={L('Kartu kesehatan', 'Health card')} note={L('Tersimpan otomatis. Cetak dan simpan di dompet untuk keadaan darurat.', 'Saved automatically. Print it and keep it in your wallet for emergencies.')} action={<button type="button" className="btn btn-secondary" disabled={!card.name.trim()} onClick={printSheet}><Printer size={17} />{L('Cetak kartu', 'Print card')}</button>}>
        <div className="grid gap-4 md:grid-cols-3">
          {field('name', L('Nama', 'Name'))}
          {field('birth', L('Tanggal lahir', 'Date of birth'), { type: 'date', max: today })}
          <Field label={L('Golongan darah', 'Blood type')}><select className="input" value={card.blood} onChange={(e) => setCard({ ...card, blood: e.target.value })}><option value="">{L('Belum tahu', 'Not sure')}</option>{['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((b) => <option key={b}>{b}</option>)}</select></Field>
          {field('allergy', L('Alergi', 'Allergies'))}
          {field('illness', L('Penyakit dan obat rutin', 'Conditions and regular medicine'))}
          {field('contact', L('Kontak darurat', 'Emergency contact'), { placeholder: L('Nama dan nomor HP', 'Name and phone number') })}
        </div>
      </Section>

      <Section title={L('Tanda gawat darurat', 'Emergency signs')} note={L('Kalau ada salah satu tanda ini, jangan menunggu. Telepon sekarang.', 'If you see any of these, do not wait. Call now.')}>
        <ul className="mb-5 grid list-disc gap-x-10 gap-y-1 pl-5 md:grid-cols-2">{SIGNS.map((s) => <li key={s}>{s}</li>)}</ul>
        <CallList ids={['medis', 'gece']} />
      </Section>
      <Nearby title={L('Rumah sakit', 'Hospitals')} places={HOSPITALS} tone="danger" moreQuery={L('puskesmas Tasikmalaya', 'health centres in Tasikmalaya')} />

      <Dialog open={visit !== null} onClose={() => setVisit(null)} title={visit?.id ? L('Ubah janji temu', 'Edit appointment') : L('Tambah janji temu', 'Add appointment')}>
        <EventForm value={{ ...visit, type: 'kesehatan' }} lockType="kesehatan" onDelete={(id) => { remove(id); setVisit(null); toast(L('Janji dihapus', 'Appointment deleted')) }} onSave={(e) => { if (save(e)) { setVisit(null); toast(L('Janji disimpan', 'Appointment saved')) } }} />
      </Dialog>
      <Dialog open={medForm} onClose={() => setMedForm(false)} title={L('Tambah obat', 'Add medicine')}>
        <form onSubmit={addMed} className="space-y-4">
          <Field label={L('Nama obat', 'Medicine name')}><input name="name" className="input" required pattern=".*\S.*" title={L('Tulis nama obat', 'Enter the medicine name')} /></Field>
          <Field label={L('Aturan pakai', 'Instructions')} hint={L('Salin persis dari label resep.', 'Copy it exactly from the prescription label.')}><input name="dose" className="input" placeholder={L('1 tablet sesudah makan', '1 tablet after meals')} /></Field>
          <div className="grid grid-cols-3 gap-3">{[0, 1, 2].map((i) => <Field key={i} label={L(`Jam ${i + 1}`, `Time ${i + 1}`)}><input name="time" type="time" className="input" required={i === 0} defaultValue={i === 0 ? '07:00' : ''} /></Field>)}</div>
          <button className="btn btn-primary w-full">{L('Simpan obat', 'Save medicine')}</button>
        </form>
      </Dialog>
      <PrintSheet>
        <div className="border border-black p-6">
          <p className="text-[18pt] font-semibold">{card.name}</p>
          {[[L('Tanggal lahir', 'Date of birth'), card.birth && fullDate(at(card.birth))], [L('Golongan darah', 'Blood type'), card.blood], [L('Alergi', 'Allergies'), card.allergy], [L('Penyakit dan obat rutin', 'Conditions and regular medicine'), card.illness], [L('Kontak darurat', 'Emergency contact'), card.contact], [L('Obat terjadwal', 'Scheduled medicine'), meds.map((m) => m.name).join(', ')]].map(([k, v]) => <p key={k}>{k}: {v || '-'}</p>)}
        </div>
      </PrintSheet>
    </Page>
  )
}
