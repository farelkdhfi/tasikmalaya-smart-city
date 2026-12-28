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
import { L } from '../lib/lang'

const CATS = ['keamanan', 'lalin']
const BLANK = { name: '', nik: '', address: '', phone: '', items: '', date: '', place: '', story: '' }

export default function Police() {
  const [lost, setLost] = useStore('lost', BLANK)
  const [ready, setReady] = useState(false)
  const set = (k) => (e) => { setLost({ ...lost, [k]: e.target.value }); setReady(false) }
  const input = (k, props) => <input className="input" value={lost[k]} onChange={set(k)} {...props} />
  const rows = [[L('Nama', 'Name'), lost.name], ['NIK', lost.nik || '-'], [L('Alamat', 'Address'), lost.address], [L('Nomor HP', 'Phone number'), lost.phone || '-'], [L('Barang yang hilang', 'Lost items'), lost.items], [L('Perkiraan tanggal', 'Approximate date'), lost.date && date(lost.date)], [L('Perkiraan tempat', 'Approximate place'), lost.place], [L('Kronologi', 'What happened'), lost.story || '-']]

  return (
    <Page title={L('Kepolisian', 'Police')} lead={L('Hubungi polisi, cari kantor terdekat, dan siapkan laporan kehilangan.', 'Call the police, find the nearest station and prepare a loss report.')}>
      <CallList ids={['polisi', 'gece']} />
      <Nearby title={L('Kantor polisi', 'Police stations')} places={POLICE} />
      <Section title={L('Catatan kehilangan', 'Lost item note')} note={L('Isi di rumah, cetak, lalu bawa ke kantor polisi supaya pembuatan surat kehilangan lebih cepat.', 'Fill it in at home, print it and take it to the police station to speed up the loss statement.')}>
        <form className="grid gap-4 md:grid-cols-2" onSubmit={(e) => { e.preventDefault(); setReady(true); setTimeout(printSheet, 50) }}>
          <Field label={L('Nama lengkap', 'Full name')}>{input('name', { required: true, autoComplete: 'name' })}</Field>
          <Field label={L('NIK', 'National ID number (NIK)')} hint={L('Boleh dikosongkan dan ditulis tangan nanti.', 'You can leave this blank and write it by hand later.')}>{input('nik', { inputMode: 'numeric', pattern: '[0-9]{16}', title: L('NIK terdiri dari 16 angka', 'The NIK has 16 digits'), maxLength: 16 })}</Field>
          <Field label={L('Alamat', 'Address')}>{input('address', { required: true })}</Field>
          <Field label={L('Nomor HP', 'Phone number')}>{input('phone', { type: 'tel' })}</Field>
          <Field label={L('Barang yang hilang', 'Lost items')} className="md:col-span-2">{input('items', { required: true, placeholder: L('KTP, SIM C, kartu ATM', 'ID card, driving licence, bank card') })}</Field>
          <Field label={L('Perkiraan tanggal hilang', 'Approximate date lost')}>{input('date', { type: 'date', required: true, max: isoDay() })}</Field>
          <Field label={L('Perkiraan tempat', 'Approximate place')}>{input('place', { required: true, placeholder: L('Sekitar Pasar Cikurubuk', 'Around Cikurubuk Market') })}</Field>
          <Field label={L('Kronologi singkat', 'What happened, briefly')} className="md:col-span-2"><textarea className="input" rows={3} value={lost.story} onChange={set('story')} /></Field>
          <div className="flex gap-2 md:col-span-2">
            <button className="btn btn-primary"><Printer size={17} />{L('Cetak atau simpan PDF', 'Print or save as PDF')}</button>
            <button type="button" className="btn btn-ghost" onClick={() => setLost(BLANK)}>{L('Kosongkan', 'Clear')}</button>
          </div>
        </form>
      </Section>
      <ReportCenter categories={CATS} title={L('Laporan keamanan', 'Security reports')} />
      {ready && (
        <PrintSheet>
          <h1 className="mb-6 text-[18pt] font-semibold">{L('Catatan kehilangan', 'Lost item note')}</h1>
          <table><tbody>{rows.map(([k, v]) => <tr key={k} className="align-top"><td className="w-52 py-1.5 pr-4">{k}</td><td className="py-1.5 whitespace-pre-wrap">{v}</td></tr>)}</tbody></table>
          <p className="mt-10">Tasikmalaya, {date(isoDay())}</p>
          <p className="mt-20">{lost.name}</p>
          <p className="mt-12 text-[10pt]">{L('Catatan pribadi untuk membantu pelaporan. Bukan surat keterangan dari kepolisian.', 'A personal note to help with reporting. Not a police statement.')}</p>
        </PrintSheet>
      )}
    </Page>
  )
}
