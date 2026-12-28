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
import { L, locale } from '../lib/lang'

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
      <Field label={L('Kata sandi', 'Password')} hint={L('Kata sandimu tidak dikirim dan tidak disimpan. Yang dicocokkan hanya potongan kode acaknya.', 'Your password is never sent or stored. Only a fragment of its hash is checked.')}>
        <span className="flex gap-1">
          <input className="input" type={show ? 'text' : 'password'} autoComplete="off" required value={value} onChange={(e) => { setValue(e.target.value); setLeak(null) }} />
          <button type="button" className="btn-icon md:size-10" onClick={() => setShow(!show)} aria-label={show ? L('Sembunyikan kata sandi', 'Hide password') : L('Tampilkan kata sandi', 'Show password')}>{show ? <EyeOff size={19} /> : <Eye size={19} />}</button>
        </span>
      </Field>
      {s && <p className="flex flex-wrap items-center gap-2"><Badge tone={s.tone}>{s.label}</Badge><span className="text-[15px] text-muted">{s.weak ? L('Memakai pola yang mudah ditebak.', 'It uses an easily guessed pattern.') : s.score === 3 ? L('Panjang dan susunannya sudah baik.', 'Good length and mix.') : L('Tambah panjangnya, minimal 12 karakter.', 'Make it longer, at least 12 characters.')}</span></p>}
      <button className="btn btn-primary" disabled={leak === 'cek'}>{leak === 'cek' ? L('Memeriksa…', 'Checking…') : L('Cek kebocoran', 'Check for leaks')}</button>
      <div aria-live="polite">
        {leak === 'gagal' && <Notice tone="warn">{L('Pemeriksaan gagal. Periksa koneksi internet lalu coba lagi.', 'The check failed. Check your internet connection and try again.')}</Notice>}
        {typeof leak === 'number' && (leak > 0
          ? <Notice tone="danger">{L('Kata sandi ini muncul ', 'This password appears ')}{leak.toLocaleString(locale())}{L(' kali dalam data yang bocor. Ganti di semua akun yang memakainya.', ' times in leaked data. Change it on every account that uses it.')}</Notice>
          : <Notice tone="ok">{L('Tidak ditemukan dalam kumpulan data bocor Have I Been Pwned.', 'Not found in the Have I Been Pwned leak collection.')}</Notice>)}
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
      <Field label={L(`Panjang: ${length} karakter`, `Length: ${length} characters`)}><input type="range" min={12} max={32} value={length} onChange={(e) => { const n = Number(e.target.value); setLength(n); setValue(randomPassword(n)) }} className="w-full accent-brand" /></Field>
      <div className="flex gap-2">
        <button type="button" className="btn btn-primary" onClick={() => copy(value)}><Copy size={16} />{L('Salin', 'Copy')}</button>
        <button type="button" className="btn btn-secondary" onClick={() => setValue(randomPassword(length))}><RefreshCw size={16} />{L('Buat lagi', 'New one')}</button>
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
        <input className="input" aria-label={L('Tautan', 'Link')} required value={value} onChange={(e) => { setValue(e.target.value); setResult(null) }} placeholder={L('Tempel tautan dari WhatsApp atau SMS', 'Paste a link from WhatsApp or SMS')} />
        <button className="btn btn-primary">{L('Periksa tautan', 'Check link')}</button>
      </form>
      <div className="mt-4" aria-live="polite">
        {result?.error && <Notice tone="warn">{result.error}</Notice>}
        {result?.domain && (
          <div className="space-y-3">
            <p>{L('Domain aslinya: ', 'The real domain is: ')}<strong className="font-semibold break-all">{result.domain}</strong></p>
            {result.found.length
              ? <Notice tone="danger"><p className="font-medium">{L('Ada ', 'There are ')}{result.found.length}{L(' tanda bahaya. Jangan isi data apa pun.', ' warning signs. Do not enter any data.')}</p><ul className="mt-1 list-disc pl-5">{result.found.map((f) => <li key={f}>{f}</li>)}</ul></Notice>
              : result.official ? <Notice tone="ok">{L('Domain ini milik situs resmi yang dikenal.', 'This domain belongs to a known official site.')}</Notice>
                : <Notice>{L('Tidak ada tanda bahaya yang mencolok, tetapi itu bukan jaminan aman. Pastikan domainnya memang milik pihak yang kamu tuju.', 'There are no obvious warning signs, but that is no guarantee. Make sure the domain really belongs to who you expect.')}</Notice>}
          </div>
        )}
      </div>
      <p className="mt-3 text-sm text-muted">{L('Tautannya hanya dibaca di browser ini, tidak dibuka.', 'The link is only read in this browser and is not opened.')}</p>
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
    <Page title={L('Keamanan digital', 'Digital safety')} lead={L('Periksa kata sandi dan tautan sebelum terlambat.', 'Check passwords and links before it is too late.')}>
      <Section title={L('Tautan ini aman?', 'Is this link safe?')}><LinkCheck /></Section>
      <div className="grid gap-12 lg:grid-cols-2">
        <Section title={L('Kata sandimu pernah bocor?', 'Has your password leaked?')}><PasswordCheck /></Section>
        <Section title={L('Buat kata sandi baru', 'Create a new password')} note={L('Acak, dibuat di browser ini. Simpan di pengelola kata sandi.', 'Random, made in this browser. Keep it in a password manager.')}><Generator /></Section>
      </div>
      <Section title={L('Pemeriksaan akun', 'Account check-up')} action={<MoreLink to="/education-center?kelas=aman">{L('Pelajari caranya', 'Learn how')}</MoreLink>}><Checklist storeKey="check:cyber" items={CYBER} unit={L('sudah aman', 'safe')} /></Section>
    </Page>
  )
}
