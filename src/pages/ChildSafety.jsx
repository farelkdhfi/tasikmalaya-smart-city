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
    <Page title="Perlindungan anak" lead="Tempat mengadu, kartu identitas anak, dan kebiasaan yang membuat anak lebih aman.">
      <div>
        <CallList ids={['sapa', 'gece']} />
        <p className="mt-3 max-w-prose text-[15px] text-muted">Kalau anak sedang dalam bahaya, telepon 112. Untuk kekerasan yang sudah terjadi atau kamu curigai, hubungi SAPA 129. Kamu boleh melapor walau bukan korban.</p>
      </div>
      <Section title="Kartu identitas anak" note="Siap ditunjukkan ke polisi kalau anak terpisah atau hilang. Cetak dan simpan satu di dompet.">
        {child ? (
          <div className="grid gap-8 md:grid-cols-[11rem_1fr]">
            <div>
              {child.photo ? <img src={child.photo} alt={`Foto ${child.name}`} className="aspect-3/4 w-44 rounded-xl object-cover" /> : <div className="grid aspect-3/4 w-44 place-items-center rounded-xl bg-wash px-4 text-center text-[15px] text-muted">Belum ada foto</div>}
              <label className="btn btn-secondary mt-3 w-44 cursor-pointer focus-within:outline-2 focus-within:outline-brand">{child.photo ? 'Ganti foto' : 'Tambah foto'}<input type="file" accept="image/*" className="sr-only" onChange={photo} /></label>
            </div>
            <div className="space-y-4">
              {children.length > 1 && <Field label="Anak"><select className="input" value={child.id} onChange={(e) => setId(e.target.value)}>{children.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></Field>}
              <p className="text-lg font-semibold">{child.name}, {ageText(child.birth)}</p>
              <div className="grid gap-4 md:grid-cols-2">
                {field('mark', 'Ciri khusus', { placeholder: 'Tahi lalat di pipi kiri' })}
                {field('allergy', 'Alergi atau penyakit')}
                {field('parent', 'Nama orang tua')}
                {field('phone', 'Nomor HP orang tua', { type: 'tel' })}
              </div>
              <button type="button" className="btn btn-primary" onClick={printSheet}><Printer size={17} />Cetak kartu</button>
            </div>
            <PrintSheet>
              <div className="flex gap-6 border border-black p-6">
                {child.photo && <img src={child.photo} alt="" className="h-52 w-40 object-cover" />}
                <div>
                  <p className="text-[18pt] font-semibold">{child.name}</p>
                  <p>{child.sex === 'L' ? 'Laki-laki' : 'Perempuan'}, lahir {date(child.birth)}</p>
                  <p>Ciri khusus: {child.mark || '-'}</p>
                  <p>Alergi atau penyakit: {child.allergy || '-'}</p>
                  <p className="mt-3">Hubungi: {child.parent || '-'}, {child.phone || '-'}</p>
                  <p className="mt-3 text-[10pt]">Diperbarui {date(isoDay())}. Darurat: 112</p>
                </div>
              </div>
            </PrintSheet>
          </div>
        ) : <Empty action={<Link to="/smart-child?baru=1" className="btn btn-primary">Tambah data anak</Link>}>Isi data anak sekali saja. Dipakai untuk kartu ini dan untuk catatan tumbuh kembang.</Empty>}
      </Section>
      <Section title="Kebiasaan aman"><Checklist storeKey="check:child" items={CHILD} unit="sudah dilakukan" /></Section>
      <ReportCenter categories={CATS} title="Catatan kejadian" />
    </Page>
  )
}
