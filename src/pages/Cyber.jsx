import { Copy, Eye, EyeOff, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import Checklist from '../components/Checklist'
import { Badge, Field, MoreLink, Notice, Page, Section } from '../components/ui'
import { CYBER } from '../data/checklists'
import { DISTRICTS } from '../data/places'
import { copy } from '../lib/files'
import { useScene } from '../lib/useScene'
import { PLACES } from '../world/views'
import { inspectUrl, pwnedCount, randomPassword, strength } from '../lib/security'

function PasswordCheck() {
  const [value, setValue] = useState('')
  const [show, setShow] = useState(false)
  const [leak, setLeak] = useState(null)
  const s = value ? strength(value) : null
  const check = async (e) => {
    e.preventDefault()
    setLeak('cek')
    try { setLeak(await pwnedCount(value)) } catch { setLeak('gagal') }
  }
  return (
    <form onSubmit={check} className="space-y-3">
      <Field label="Kata sandi" hint="Kata sandimu tidak dikirim dan tidak disimpan. Yang dicocokkan hanya potongan kode acaknya.">
        <span className="flex gap-1">
          <input className="input" type={show ? 'text' : 'password'} autoComplete="off" required value={value} onChange={(e) => { setValue(e.target.value); setLeak(null) }} />
          <button type="button" className="btn-icon md:size-10" onClick={() => setShow(!show)} aria-label={show ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}>{show ? <EyeOff size={19} /> : <Eye size={19} />}</button>
        </span>
      </Field>
      {s && <p className="flex flex-wrap items-center gap-2"><Badge tone={s.tone}>{s.label}</Badge><span className="text-[15px] text-muted">{s.weak ? 'Memakai pola yang mudah ditebak.' : s.score === 3 ? 'Panjang dan susunannya sudah baik.' : 'Tambah panjangnya, minimal 12 karakter.'}</span></p>}
      <button className="btn btn-primary" disabled={leak === 'cek'}>{leak === 'cek' ? 'Memeriksa…' : 'Cek kebocoran'}</button>
      <div aria-live="polite">
        {leak === 'gagal' && <Notice tone="warn">Pemeriksaan gagal. Periksa koneksi internet lalu coba lagi.</Notice>}
        {typeof leak === 'number' && (leak > 0
          ? <Notice tone="danger">Kata sandi ini muncul {leak.toLocaleString('id-ID')} kali dalam data yang bocor. Ganti di semua akun yang memakainya.</Notice>
          : <Notice tone="ok">Tidak ditemukan dalam kumpulan data bocor Have I Been Pwned.</Notice>)}
      </div>
    </form>
  )
}

function Generator() {
  const [length, setLength] = useState(18)
  const [value, setValue] = useState(() => randomPassword(18))
  return (
    <div className="space-y-4">
      <p className="rounded-lg bg-wash px-4 py-3 text-lg font-medium break-all">{value}</p>
      <Field label={`Panjang: ${length} karakter`}><input type="range" min={12} max={32} value={length} onChange={(e) => { const n = Number(e.target.value); setLength(n); setValue(randomPassword(n)) }} className="w-full accent-brand" /></Field>
      <div className="flex gap-2">
        <button type="button" className="btn btn-primary" onClick={() => copy(value)}><Copy size={16} />Salin</button>
        <button type="button" className="btn btn-secondary" onClick={() => setValue(randomPassword(length))}><RefreshCw size={16} />Buat lagi</button>
      </div>
    </div>
  )
}

function LinkCheck() {
  const [value, setValue] = useState('')
  const [result, setResult] = useState(null)
  return (
    <div className="max-w-2xl">
      <form className="flex flex-col gap-2 sm:flex-row" onSubmit={(e) => { e.preventDefault(); setResult(inspectUrl(value)) }}>
        <input className="input" aria-label="Tautan" required value={value} onChange={(e) => { setValue(e.target.value); setResult(null) }} placeholder="Tempel tautan dari WhatsApp atau SMS" />
        <button className="btn btn-primary">Periksa tautan</button>
      </form>
      <div className="mt-4" aria-live="polite">
        {result?.error && <Notice tone="warn">{result.error}</Notice>}
        {result?.domain && (
          <div className="space-y-3">
            <p>Domain aslinya: <strong className="font-semibold break-all">{result.domain}</strong></p>
            {result.found.length
              ? <Notice tone="danger"><p className="font-medium">Ada {result.found.length} tanda bahaya. Jangan isi data apa pun.</p><ul className="mt-1 list-disc pl-5">{result.found.map((f) => <li key={f}>{f}</li>)}</ul></Notice>
              : result.official ? <Notice tone="ok">Domain ini milik situs resmi yang dikenal.</Notice>
                : <Notice>Tidak ada tanda bahaya yang mencolok, tetapi itu bukan jaminan aman. Pastikan domainnya memang milik pihak yang kamu tuju.</Notice>}
          </div>
        )}
      </div>
      <p className="mt-3 text-sm text-muted">Tautannya hanya dibaca di browser ini, tidak dibuka.</p>
    </div>
  )
}

const hub = PLACES['alun-alun']
const SCENE = {
  dome: { point: [-7.3275, 108.2207], r: 92 },
  arcs: [...Object.values(PLACES).slice(1, 8), ...DISTRICTS.slice(2, 8).map((d) => d.point)].map((p, i) => [hub, p, i % 3 ? 'brand' : 'gold']),
}

export default function Cyber() {
  useScene(SCENE)
  return (
    <Page title="Keamanan digital" lead="Periksa kata sandi dan tautan sebelum terlambat.">
      <Section title="Tautan ini aman?"><LinkCheck /></Section>
      <div className="grid gap-12 lg:grid-cols-2">
        <Section title="Kata sandimu pernah bocor?"><PasswordCheck /></Section>
        <Section title="Buat kata sandi baru" note="Acak, dibuat di browser ini. Simpan di pengelola kata sandi."><Generator /></Section>
      </div>
      <Section title="Pemeriksaan akun" action={<MoreLink to="/education-center?kelas=aman">Pelajari caranya</MoreLink>}><Checklist storeKey="check:cyber" items={CYBER} unit="sudah aman" /></Section>
    </Page>
  )
}
