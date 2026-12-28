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

const SCENE = { dome: { point: [-7.33645, 108.22145], r: 24, tone: 'ok' } }
const KIND = { weight: { label: 'Berat', unit: 'kg', min: 1, max: 80 }, height: { label: 'Tinggi', unit: 'cm', min: 30, max: 180 } }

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
    if (setChildren((l) => (form.id ? l.map((c) => (c.id === form.id ? { ...c, ...base } : c)) : [...l, { id: newId, records: [], vaccines: {}, ...base }]))) { setId(newId); close(); toast('Data anak disimpan') }
  }
  const addRecord = (e) => {
    e.preventDefault()
    const f = Object.fromEntries(new FormData(e.currentTarget))
    if (!f.weight && !f.height) return toast('Isi berat atau tinggi.', 'danger')
    if (patch((c) => ({ ...c, records: [...c.records.filter((r) => r.date !== f.date), { date: f.date, weight: Number(f.weight) || null, height: Number(f.height) || null }] }))) { e.currentTarget.reset(); toast('Ukuran disimpan') }
  }

  return (
    <Page title="Tumbuh kembang anak" lead="Catat berat, tinggi, dan imunisasi, lalu bandingkan dengan standar WHO."
      actions={child && <>
        {children.length > 1 && <select className="input w-auto!" aria-label="Pilih anak" value={child.id} onChange={(e) => setId(e.target.value)}>{children.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>}
        <button type="button" className="btn btn-secondary" onClick={() => setForm(child)}>Ubah data</button>
        <button type="button" className="btn btn-secondary" onClick={() => setForm({})}><Plus size={17} />Tambah anak</button>
      </>}>
      {!child ? <Empty action={<button type="button" className="btn btn-primary" onClick={() => setForm({})}>Tambah data anak</button>}>Isi nama, tanggal lahir, dan jenis kelamin anak. Grafik dan jadwal imunisasinya langsung disesuaikan.</Empty> : (
        <>
          <Section title={`${child.name}, ${ageText(child.birth)}`} action={<Segmented label="Jenis grafik" value={kind} onChange={setKind} options={[['weight', 'Berat'], ['height', 'Tinggi']]} />}>
            <div className="grid gap-8 lg:grid-cols-[1fr_18rem]">
              <div>
                <Lines data={chart} x="m" unit={KIND[kind].unit} height={300} label={`Grafik ${KIND[kind].label.toLowerCase()} menurut umur dalam bulan`} xProps={{ unit: ' bln' }}
                  lines={[{ key: 'child', name: child.name, color: '#3987e5', dots: true }, { key: 'median', name: 'Median WHO', color: '#8fa9c2' }, { key: 'low', name: 'Batas bawah WHO (-2 SD)', color: '#8fa9c2', dash: '4 4' }]} />
                {last && ref && <div className="mt-4">{last[kind] < ref.low
                  ? <Notice tone="warn">{KIND[kind].label} terakhir {num(last[kind], 1)} {KIND[kind].unit}, di bawah garis -2 SD untuk umurnya. Ukur ulang dan bicarakan dengan bidan, posyandu, atau dokter anak.</Notice>
                  : <Notice>{KIND[kind].label} terakhir {num(last[kind], 1)} {KIND[kind].unit}. Median WHO untuk umurnya {num(ref.median, 1)} {KIND[kind].unit}. Arah garis dari bulan ke bulan lebih penting daripada satu angka.</Notice>}</div>}
                {monthsBetween(child.birth, today) > 60 && <p className="mt-3 text-[15px] text-muted">Garis pembanding WHO di sini hanya sampai umur 60 bulan.</p>}
              </div>
              <div>
                <form onSubmit={addRecord} className="space-y-3">
                  <Field label="Tanggal ukur"><input name="date" type="date" className="input" required defaultValue={today} min={child.birth} max={today} /></Field>
                  <div className="grid grid-cols-2 gap-3">{Object.entries(KIND).map(([k, v]) => <Field key={k} label={`${v.label} (${v.unit})`}><input name={k} type="number" step="0.1" min={v.min} max={v.max} className="input" /></Field>)}</div>
                  <button className="btn btn-primary w-full">Simpan ukuran</button>
                </form>
                {records.length > 0 && <ul className="mt-5 max-h-56 divide-y divide-line overflow-y-auto border-y border-line text-[15px]">{[...records].reverse().map((r) => <li key={r.date} className="flex items-center justify-between gap-2"><span>{date(at(r.date))}<span className="block text-muted">{[r.weight && `${num(r.weight, 1)} kg`, r.height && `${num(r.height, 1)} cm`].filter(Boolean).join(', ')}</span></span><DeleteButton onDelete={() => patch((c) => ({ ...c, records: c.records.filter((x) => x.date !== r.date) }))} /></li>)}</ul>}
              </div>
            </div>
          </Section>
          <Section title="Imunisasi" note="Jadwal imunisasi rutin Kementerian Kesehatan. Ikuti buku KIA dan arahan petugas kalau berbeda.">
            <ul className="divide-y divide-line border-y border-line">
              {VACCINES.map((v) => {
                const due = addMonths(child.birth, v.month)
                const done = child.vaccines?.[v.id]
                const late = !done && addMonths(child.birth, v.month + 1) <= today
                return (
                  <CheckRow key={v.id} checked={!!done} onChange={() => patch((c) => ({ ...c, vaccines: { ...c.vaccines, [v.id]: done ? undefined : today } }))}
                    extra={done ? <span className="text-[15px] text-muted">Dicatat {date(at(done))}</span> : late ? <Badge tone="warn">Belum dicatat</Badge> : due <= today ? <Badge tone="brand">Waktunya sekarang</Badge> : <span className="text-[15px] text-muted">{date(at(due))}</span>}>
                    <span className="font-medium">{v.name}</span><span className="block text-[15px] text-muted">{v.when}</span>
                  </CheckRow>
                )
              })}
            </ul>
            <p className="mt-3 text-[15px] text-muted">Di kelas 1, 2, 5, dan 6 SD ada imunisasi lanjutan lewat sekolah. Kalau ada yang terlewat, tanyakan imunisasi kejar ke puskesmas.</p>
          </Section>
          <p className="text-[15px]"><Link to="/child-protection" className="link">Cetak kartu identitas {child.name}</Link></p>
        </>
      )}
      <Dialog open={form !== null} onClose={close} title={form?.id ? 'Ubah data anak' : 'Tambah data anak'}>
        <form onSubmit={saveChild} className="space-y-4">
          <Field label="Nama"><input name="name" className="input" required pattern=".*\S.*" title="Tulis nama anak" maxLength={60} defaultValue={form?.name} /></Field>
          <Field label="Tanggal lahir"><input name="birth" type="date" className="input" required max={today} min="2008-01-01" defaultValue={form?.birth} /></Field>
          <Field label="Jenis kelamin" hint="Standar WHO berbeda untuk anak laki-laki dan perempuan."><select name="sex" className="input" defaultValue={form?.sex ?? 'P'}><option value="P">Perempuan</option><option value="L">Laki-laki</option></select></Field>
          <div className="flex justify-between">{form?.id ? <DeleteButton onDelete={() => { setChildren((l) => l.filter((c) => c.id !== form.id)); close(); toast('Data anak dihapus') }} /> : <span />}<button className="btn btn-primary">Simpan</button></div>
        </form>
      </Dialog>
    </Page>
  )
}
