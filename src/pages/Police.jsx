import { Printer } from 'lucide-react'
import { useState } from 'react'
import CallList from '../components/CallList'
import Nearby from '../components/Nearby'
import PrintSheet from '../components/PrintSheet'
import ReportCenter from '../components/ReportCenter'
import { Field, Page, Section } from '../components/ui'
import { POLICE } from '../data/places'
import { date, isoDay } from '../lib/format'
import { printSheet } from '../lib/print'
import { useStore } from '../lib/store'

const CATS = ['keamanan', 'lalin']
const BLANK = { name: '', nik: '', address: '', phone: '', items: '', date: '', place: '', story: '' }

export default function Police() {
  const [lost, setLost] = useStore('lost', BLANK)
  const [ready, setReady] = useState(false)
  const set = (k) => (e) => { setLost({ ...lost, [k]: e.target.value }); setReady(false) }
  const input = (k, props) => <input className="input" value={lost[k]} onChange={set(k)} {...props} />
  const rows = [['Nama', lost.name], ['NIK', lost.nik || '-'], ['Alamat', lost.address], ['Nomor HP', lost.phone || '-'], ['Barang yang hilang', lost.items], ['Perkiraan tanggal', lost.date && date(lost.date)], ['Perkiraan tempat', lost.place], ['Kronologi', lost.story || '-']]

  return (
    <Page title="Kepolisian" lead="Hubungi polisi, cari kantor terdekat, dan siapkan laporan kehilangan.">
      <CallList ids={['polisi', 'gece']} />
      <Nearby title="Kantor polisi" places={POLICE} />
      <Section title="Catatan kehilangan" note="Isi di rumah, cetak, lalu bawa ke kantor polisi supaya pembuatan surat kehilangan lebih cepat.">
        <form className="grid gap-4 md:grid-cols-2" onSubmit={(e) => { e.preventDefault(); setReady(true); setTimeout(printSheet, 50) }}>
          <Field label="Nama lengkap">{input('name', { required: true, autoComplete: 'name' })}</Field>
          <Field label="NIK" hint="Boleh dikosongkan dan ditulis tangan nanti.">{input('nik', { inputMode: 'numeric', pattern: '[0-9]{16}', title: 'NIK terdiri dari 16 angka', maxLength: 16 })}</Field>
          <Field label="Alamat">{input('address', { required: true })}</Field>
          <Field label="Nomor HP">{input('phone', { type: 'tel' })}</Field>
          <Field label="Barang yang hilang" className="md:col-span-2">{input('items', { required: true, placeholder: 'KTP, SIM C, kartu ATM' })}</Field>
          <Field label="Perkiraan tanggal hilang">{input('date', { type: 'date', required: true, max: isoDay() })}</Field>
          <Field label="Perkiraan tempat">{input('place', { required: true, placeholder: 'Sekitar Pasar Cikurubuk' })}</Field>
          <Field label="Kronologi singkat" className="md:col-span-2"><textarea className="input" rows={3} value={lost.story} onChange={set('story')} /></Field>
          <div className="flex gap-2 md:col-span-2">
            <button className="btn btn-primary"><Printer size={17} />Cetak atau simpan PDF</button>
            <button type="button" className="btn btn-ghost" onClick={() => setLost(BLANK)}>Kosongkan</button>
          </div>
        </form>
      </Section>
      <ReportCenter categories={CATS} title="Laporan keamanan" />
      {ready && (
        <PrintSheet>
          <h1 className="mb-6 text-[18pt] font-semibold">Catatan kehilangan</h1>
          <table><tbody>{rows.map(([k, v]) => <tr key={k} className="align-top"><td className="w-52 py-1.5 pr-4">{k}</td><td className="py-1.5 whitespace-pre-wrap">{v}</td></tr>)}</tbody></table>
          <p className="mt-10">Tasikmalaya, {date(isoDay())}</p>
          <p className="mt-20">{lost.name}</p>
          <p className="mt-12 text-[10pt]">Catatan pribadi untuk membantu pelaporan. Bukan surat keterangan dari kepolisian.</p>
        </PrintSheet>
      )}
    </Page>
  )
}
