import { Printer } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import CallList from '../components/CallList'
import Checklist from '../components/Checklist'
import PrintSheet from '../components/PrintSheet'
import ReportCenter from '../components/ReportCenter'
import { Empty, Field, Page, Section } from '../components/ui'
import { CHILD } from '../data/checklists'
import { shrinkImage } from '../lib/files'
import { ageText, date, isoDay } from '../lib/format'
import { printSheet } from '../lib/print'
import { NONE } from '../lib/reports'
import { useScene } from '../lib/useScene'
import { useStore } from '../lib/store'
import { toast } from '../lib/toast'
import { L } from '../lib/lang'

const CATS = ['anak']
const SCENE = { dome: { point: [-7.33645, 108.22145], r: 34, tone: 'gold' } }

export default function ChildSafety() {
  const [children, setChildren] = useStore('children', NONE)
  const [id, setId] = useState(null)
  useScene(SCENE)
  const child = children.find((c) => c.id === id) ?? children[0]
  const patch = (p) => setChildren((l) => l.map((c) => (c.id === child.id ? { ...c, ...p } : c)))
  const photo = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try { patch({ photo: await shrinkImage(file, 500) }) } catch (err) { toast(err.message, 'danger') }
  }
  const field = (k, label, props) => <Field label={label}><input className="input" value={child[k] ?? ''} onChange={(e) => patch({ [k]: e.target.value })} {...props} /></Field>

  return (
    <Page title={L('Perlindungan anak', 'Child protection')} lead={L('Tempat mengadu, kartu identitas anak, dan kebiasaan yang membuat anak lebih aman.', 'Where to report, a child ID card, and habits that keep children safer.')}>
      <div>
        <CallList ids={['sapa', 'gece']} />
        <p className="mt-3 max-w-prose text-[15px] text-muted">{L('Kalau anak sedang dalam bahaya, telepon 112. Untuk kekerasan yang sudah terjadi atau kamu curigai, hubungi SAPA 129. Kamu boleh melapor walau bukan korban.', 'If a child is in danger, call 112. For violence that has happened or that you suspect, contact SAPA 129. You can report even if you are not the victim.')}</p>
      </div>
      <Section title={L('Kartu identitas anak', 'Child ID card')} note={L('Siap ditunjukkan ke polisi kalau anak terpisah atau hilang. Cetak dan simpan satu di dompet.', 'Ready to show the police if a child gets separated or lost. Print it and keep one in your wallet.')}>
        {child ? (
          <div className="grid gap-8 md:grid-cols-[11rem_1fr]">
            <div>
              {child.photo ? <img src={child.photo} alt={L(`Foto ${child.name}`, `Photo of ${child.name}`)} className="aspect-3/4 w-44 rounded-xl object-cover" /> : <div className="grid aspect-3/4 w-44 place-items-center rounded-xl bg-wash px-4 text-center text-[15px] text-muted">{L('Belum ada foto', 'No photo yet')}</div>}
              <label className="btn btn-secondary mt-3 w-44 cursor-pointer focus-within:outline-2 focus-within:outline-brand">{child.photo ? L('Ganti foto', 'Change photo') : L('Tambah foto', 'Add photo')}<input type="file" accept="image/*" className="sr-only" onChange={photo} /></label>
            </div>
            <div className="space-y-4">
              {children.length > 1 && <Field label={L('Anak', 'Child')}><select className="input" value={child.id} onChange={(e) => setId(e.target.value)}>{children.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>}
              <p className="text-lg font-semibold">{child.name}, {ageText(child.birth)}</p>
              <div className="grid gap-4 md:grid-cols-2">
                {field('mark', L('Ciri khusus', 'Distinguishing marks'), { placeholder: L('Tahi lalat di pipi kiri', 'Mole on the left cheek') })}
                {field('allergy', L('Alergi atau penyakit', 'Allergies or conditions'))}
                {field('parent', L('Nama orang tua', 'Parent\'s name'))}
                {field('phone', L('Nomor HP orang tua', 'Parent\'s phone'), { type: 'tel' })}
              </div>
              <button type="button" className="btn btn-primary" onClick={printSheet}><Printer size={17} />{L('Cetak kartu', 'Print card')}</button>
            </div>
            <PrintSheet>
              <div className="flex gap-6 border border-black p-6">
                {child.photo && <img src={child.photo} alt="" className="h-52 w-40 object-cover" />}
                <div>
                  <p className="text-[18pt] font-semibold">{child.name}</p>
                  <p>{child.sex === 'L' ? L('Laki-laki', 'Male') : L('Perempuan', 'Female')}{L(', lahir ', ', born ')}{date(child.birth)}</p>
                  <p>{L('Ciri khusus: ', 'Distinguishing marks: ')}{child.mark || '-'}</p>
                  <p>{L('Alergi atau penyakit: ', 'Allergies or conditions: ')}{child.allergy || '-'}</p>
                  <p className="mt-3">{L('Hubungi: ', 'Contact: ')}{child.parent || '-'}, {child.phone || '-'}</p>
                  <p className="mt-3 text-[10pt]">{L('Diperbarui ', 'Updated ')}{date(isoDay())}{L('. Darurat: 112', '. Emergency: 112')}</p>
                </div>
              </div>
            </PrintSheet>
          </div>
        ) : <Empty action={<Link to="/smart-child?baru=1" className="btn btn-primary">{L('Tambah data anak', 'Add a child')}</Link>}>{L('Isi data anak sekali saja. Dipakai untuk kartu ini dan untuk catatan tumbuh kembang.', 'Enter the child\'s details once. They are used for this card and for the growth record.')}</Empty>}
      </Section>
      <Section title={L('Kebiasaan aman', 'Safe habits')}><Checklist storeKey="check:child" items={CHILD} unit={L('sudah dilakukan', 'done')} /></Section>
      <ReportCenter categories={CATS} title={L('Catatan kejadian', 'Incident notes')} />
    </Page>
  )
}
