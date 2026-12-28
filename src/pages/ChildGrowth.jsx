import { Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Lines } from '../components/charts'
import { Badge, CheckRow, DeleteButton, Dialog, Empty, Field, Notice, Page, Section, Segmented } from '../components/ui'
import { GROWTH, VACCINES, whoAt } from '../data/child'
import { ageText, at, date, isoDay, monthsBetween, num } from '../lib/format'
import { NONE } from '../lib/reports'
import { useScene } from '../lib/useScene'
import { uid, useStore } from '../lib/store'
import { toast } from '../lib/toast'
import { B, L, live } from '../lib/lang'

const SCENE = { dome: { point: [-7.33645, 108.22145], r: 24, tone: 'ok' } }
const KIND = live({ weight: { label: B('Berat', 'Weight'), unit: 'kg', min: 1, max: 80 }, height: { label: B('Tinggi', 'Height'), unit: 'cm', min: 30, max: 180 } })

function addMonths(birth, n) {
  const [y, m, d] = birth.split('-').map(Number)
  const last = new Date(Date.UTC(y, m - 1 + n + 1, 0)).getUTCDate()
  return new Date(Date.UTC(y, m - 1 + n, Math.min(d, last))).toISOString().slice(0, 10)
}

export default function ChildGrowth() {
  useScene(SCENE)
  const [params, setParams] = useSearchParams()
  const [children, setChildren] = useStore('children', NONE)
  const [id, setId] = useState(null)
  const [form, setForm] = useState(params.get('baru') ? {} : null)
  const [kind, setKind] = useState('weight')
  const today = isoDay()
  const child = children.find((c) => c.id === id) ?? children[0]
  const patch = (fn) => setChildren((l) => l.map((c) => (c.id === child.id ? fn(c) : c)))
  const close = () => { setForm(null); if (params.size) setParams({}, { replace: true }) }

  const records = useMemo(() => [...(child?.records ?? [])].sort((a, b) => a.date.localeCompare(b.date)), [child])
  const chart = useMemo(() => {
    if (!child) return []
    const table = GROWTH[child.sex][kind]
    const end = Math.min(60, Math.max(12, monthsBetween(child.birth, today) + 3))
    const rows = new Map(Array.from({ length: end + 1 }, (_, m) => [m, { m, median: +whoAt(table, m).median.toFixed(1), low: +whoAt(table, m).low.toFixed(1) }]))
    records.forEach((r) => {
      const m = monthsBetween(child.birth, r.date)
      if (r[kind] && rows.has(m)) rows.get(m).child = r[kind]
    })
    return [...rows.values()]
  }, [child, kind, records, today])
  const last = records.filter((r) => r[kind]).at(-1)
  const ref = last && whoAt(GROWTH[child.sex][kind], monthsBetween(child.birth, last.date))

  const saveChild = (e) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget))
    const base = { name: f.name.trim(), birth: f.birth, sex: f.sex }
    const newId = form.id ?? uid()
    if (setChildren((l) => (form.id ? l.map((c) => (c.id === form.id ? { ...c, ...base } : c)) : [...l, { id: newId, records: [], vaccines: {}, ...base }]))) { setId(newId); close(); toast(L('Data anak disimpan', 'Child saved')) }
  }
  const addRecord = (e) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget))
    if (!f.weight && !f.height) return toast(L('Isi berat atau tinggi.', 'Enter a weight or height.'), 'danger')
    if (patch((c) => ({ ...c, records: [...c.records.filter((r) => r.date !== f.date), { date: f.date, weight: Number(f.weight) || null, height: Number(f.height) || null }] }))) { e.currentTarget.reset(); toast(L('Ukuran disimpan', 'Measurement saved')) }
  }

  return (
    <Page title={L('Tumbuh kembang anak', 'Child growth')} lead={L('Catat berat, tinggi, dan imunisasi, lalu bandingkan dengan standar WHO.', 'Record weight, height and vaccines, then compare them with WHO standards.')}
      actions={child && <>
        {children.length > 1 && <select className="input w-auto!" aria-label={L('Pilih anak', 'Choose a child')} value={child.id} onChange={(e) => setId(e.target.value)}>{children.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>}
        <button type="button" className="btn btn-secondary" onClick={() => setForm(child)}>{L('Ubah data', 'Edit details')}</button>
        <button type="button" className="btn btn-secondary" onClick={() => setForm({})}><Plus size={17} />{L('Tambah anak', 'Add child')}</button>
      </>}>
      {!child ? <Empty action={<button type="button" className="btn btn-primary" onClick={() => setForm({})}>{L('Tambah data anak', 'Add a child')}</button>}>{L('Isi nama, tanggal lahir, dan jenis kelamin anak. Grafik dan jadwal imunisasinya langsung disesuaikan.', 'Enter the child\'s name, date of birth and sex. The chart and vaccine schedule adjust right away.')}</Empty> : (
        <>
          <Section title={`${child.name}, ${ageText(child.birth)}`} action={<Segmented label={L('Jenis grafik', 'Chart type')} value={kind} onChange={setKind} options={[['weight', L('Berat', 'Weight')], ['height', L('Tinggi', 'Height')]]} />}>
            <div className="grid gap-8 lg:grid-cols-[1fr_18rem]">
              <div>
                <Lines data={chart} x="m" unit={KIND[kind].unit} height={300} label={L(`Grafik ${KIND[kind].label.toLowerCase()} menurut umur dalam bulan`, `Chart of ${KIND[kind].label.toLowerCase()} by age in months`)} xProps={{ unit: ' bln' }}
                  lines={[{ key: 'child', name: child.name, color: '#c98500', dots: true }, { key: 'median', name: L('Median WHO', 'WHO median'), color: '#9b9994' }, { key: 'low', name: L('Batas bawah WHO (-2 SD)', 'WHO lower limit (-2 SD)'), color: '#9b9994', dash: '4 4' }]} />
                {last && ref && <div className="mt-4">{last[kind] < ref.low
                  ? <Notice tone="warn">{KIND[kind].label}{L(' terakhir ', ' was last ')}{num(last[kind], 1)} {KIND[kind].unit}{L(', di bawah garis -2 SD untuk umurnya. Ukur ulang dan bicarakan dengan bidan, posyandu, atau dokter anak.', ', below the -2 SD line for this age. Measure again and talk to a midwife, health post or paediatrician.')}</Notice>
                  : <Notice>{KIND[kind].label}{L(' terakhir ', ' was last ')}{num(last[kind], 1)} {KIND[kind].unit}{L('. Median WHO untuk umurnya ', '. The WHO median for this age is ')}{num(ref.median, 1)} {KIND[kind].unit}{L('. Arah garis dari bulan ke bulan lebih penting daripada satu angka.', '. The direction of the line from month to month matters more than one number.')}</Notice>}</div>}
                {monthsBetween(child.birth, today) > 60 && <p className="mt-3 text-[15px] text-muted">{L('Garis pembanding WHO di sini hanya sampai umur 60 bulan.', 'The WHO comparison lines here only go up to 60 months.')}</p>}
              </div>
              <div>
                <form onSubmit={addRecord} className="space-y-3">
                  <Field label={L('Tanggal ukur', 'Date measured')}><input name="date" type="date" className="input" required defaultValue={today} min={child.birth} max={today} /></Field>
                  <div className="grid grid-cols-2 gap-3">{Object.entries(KIND).map(([k, v]) => <Field key={k} label={`${v.label} (${v.unit})`}><input name={k} type="number" step="0.1" min={v.min} max={v.max} className="input" /></Field>)}</div>
                  <button className="btn btn-primary w-full">{L('Simpan ukuran', 'Save measurement')}</button>
                </form>
                {records.length > 0 && <ul className="mt-5 max-h-56 divide-y divide-line overflow-y-auto border-y border-line text-[15px]">{[...records].reverse().map((r) => <li key={r.date} className="flex items-center justify-between gap-2"><span>{date(at(r.date))}<span className="block text-muted">{[r.weight && `${num(r.weight, 1)} kg`, r.height && `${num(r.height, 1)} cm`].filter(Boolean).join(', ')}</span></span><DeleteButton onDelete={() => patch((c) => ({ ...c, records: c.records.filter((x) => x.date !== r.date) }))} /></li>)}</ul>}
              </div>
            </div>
          </Section>
          <Section title={L('Imunisasi', 'Vaccines')} note={L('Jadwal imunisasi rutin Kementerian Kesehatan. Ikuti buku KIA dan arahan petugas kalau berbeda.', 'The Ministry of Health routine schedule. Follow your KIA book and health worker if they differ.')}>
            <ul className="divide-y divide-line border-y border-line">
              {VACCINES.map((v) => {
                const due = addMonths(child.birth, v.month)
                const done = child.vaccines?.[v.id]
                const late = !done && addMonths(child.birth, v.month + 1) <= today
                return (
                  <CheckRow key={v.id} checked={!!done} onChange={() => patch((c) => ({ ...c, vaccines: { ...c.vaccines, [v.id]: done ? undefined : today } }))}
                    extra={done ? <span className="text-[15px] text-muted">{L('Dicatat ', 'Recorded ')}{date(at(done))}</span> : late ? <Badge tone="warn">{L('Belum dicatat', 'Not recorded')}</Badge> : due <= today ? <Badge tone="brand">{L('Waktunya sekarang', 'Due now')}</Badge> : <span className="text-[15px] text-muted">{date(at(due))}</span>}>
                    <span className="font-medium">{v.name}</span><span className="block text-[15px] text-muted">{v.when}</span>
                  </CheckRow>
                )
              })}
            </ul>
            <p className="mt-3 text-[15px] text-muted">{L('Di kelas 1, 2, 5, dan 6 SD ada imunisasi lanjutan lewat sekolah. Kalau ada yang terlewat, tanyakan imunisasi kejar ke puskesmas.', 'Follow-up vaccines are given at school in grades 1, 2, 5 and 6. If any were missed, ask the health centre about catch-up doses.')}</p>
          </Section>
          <p className="text-[15px]"><Link to="/child-protection" className="link">{L('Cetak kartu identitas ', 'Print the ID card for ')}{child.name}</Link></p>
        </>
      )}
      <Dialog open={form !== null} onClose={close} title={form?.id ? L('Ubah data anak', 'Edit child') : L('Tambah data anak', 'Add a child')}>
        <form onSubmit={saveChild} className="space-y-4">
          <Field label={L('Nama', 'Name')}><input name="name" className="input" required pattern=".*\S.*" title={L('Tulis nama anak', 'Enter the child\'s name')} maxLength={60} defaultValue={form?.name} /></Field>
          <Field label={L('Tanggal lahir', 'Date of birth')}><input name="birth" type="date" className="input" required max={today} min="2008-01-01" defaultValue={form?.birth} /></Field>
          <Field label={L('Jenis kelamin', 'Sex')} hint={L('Standar WHO berbeda untuk anak laki-laki dan perempuan.', 'WHO standards differ for boys and girls.')}><select name="sex" className="input" defaultValue={form?.sex ?? 'P'}><option value="P">{L('Perempuan', 'Female')}</option><option value="L">{L('Laki-laki', 'Male')}</option></select></Field>
          <div className="flex justify-between">{form?.id ? <DeleteButton onDelete={() => { setChildren((l) => l.filter((c) => c.id !== form.id)); close(); toast(L('Data anak dihapus', 'Child deleted')) }} /> : <span />}<button className="btn btn-primary">{L('Simpan', 'Save')}</button></div>
        </form>
      </Dialog>
    </Page>
  )
}
