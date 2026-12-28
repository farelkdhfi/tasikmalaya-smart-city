import { Copy, LocateFixed } from 'lucide-react'
import { useMemo, useState } from 'react'
import CallList from '../components/CallList'
import MapView from '../components/MapView'
import { DeleteButton, Empty, Field, Notice, Page, Section } from '../components/ui'
import { copy, waLink } from '../lib/files'
import { dateTime } from '../lib/format'
import { locate, mapsLink, reverse } from '../lib/geo'
import { NONE } from '../lib/reports'
import { useScene } from '../lib/useScene'
import { uid, useStore } from '../lib/store'
import { flyTo } from '../world/bridge'
import { toast } from '../lib/toast'

const cleanPhone = (v) => {
  const d = v.replace(/\D/g, '')
  return d.startsWith('0') ? '62' + d.slice(1) : d
}

export default function Emergency() {
  const [contacts, setContacts] = useStore('contacts', NONE)
  const [here, setHere] = useState(null)
  const [busy, setBusy] = useState(false)

  const find = async () => {
    setBusy(true)
    try {
      const { point, accuracy } = await locate()
      const base = { point, accuracy, at: Date.now(), place: '' }
      setHere(base)
      const place = await reverse(point).catch(() => '')
      setHere({ ...base, place })
      flyTo(point, 60)
    } catch (e) { toast(e.message, 'danger') }
    setBusy(false)
  }
  useScene(useMemo(() => (here
    ? { markers: [{ id: 'saya', point: here.point, label: 'Lokasi kamu', sub: here.place.split(',')[0], tone: 'danger' }], pulse: { point: here.point, tone: 'danger' } }
    : { pulse: { point: [-7.3275, 108.2207], tone: 'danger' } }), [here]))
  const text = here && `Saya butuh bantuan. Lokasi saya${here.place ? ` di ${here.place}` : ''}: ${mapsLink(here.point)} (${dateTime(here.at)})`

  const add = (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const phone = cleanPhone(f.get('phone'))
    if (phone.length < 8) return toast('Nomor telepon terlalu pendek.', 'danger')
    if (setContacts((l) => [...l, { id: uid(), name: f.get('name').trim(), relation: f.get('relation').trim(), phone }])) {
      e.currentTarget.reset()
      toast('Kontak disimpan')
    }
  }

  return (
    <Page size="sm" title="Darurat" lead="Ada yang terancam bahaya? Telepon 112 sekarang. Sebutkan lokasi lebih dulu, lalu kejadiannya.">
      <CallList ids={['gece', 'medis', 'polisi', 'damkar', 'sapa']} />
      <Section title="Lokasi saya" note="Bacakan ke petugas atau kirim ke keluarga."
        action={<button type="button" className="btn btn-primary" onClick={find} disabled={busy}><LocateFixed size={17} />{busy ? 'Membaca lokasi…' : here ? 'Perbarui lokasi' : 'Tampilkan lokasi saya'}</button>}>
        {here ? (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-4">
              <p className="text-xl leading-snug font-semibold">{here.place || 'Mencari nama jalan…'}</p>
              <p className="text-muted">{here.point[0].toFixed(5)}, {here.point[1].toFixed(5)}. Ketepatan sekitar {here.accuracy} meter.</p>
              <div className="flex flex-wrap gap-2">
                <a className="btn btn-primary" href={waLink(text)} target="_blank" rel="noreferrer">Kirim lewat WhatsApp</a>
                <button type="button" className="btn btn-secondary" onClick={() => copy(text)}><Copy size={16} />Salin</button>
                <a className="btn btn-ghost" href={mapsLink(here.point)} target="_blank" rel="noreferrer">Buka di Google Maps</a>
              </div>
            </div>
            <MapView picked={here.point} center={here.point} zoom={16} className="h-64" label="Peta lokasi saya" />
          </div>
        ) : <Empty>Lokasi hanya dibaca saat tombolnya ditekan. Koordinatnya dikirim ke OpenStreetMap untuk mencari nama jalan.</Empty>}
      </Section>
      <Section title="Kontak keluarga" note="Hubungi orang terdekat dengan satu ketukan. Kalau lokasi sudah tampil, tautannya ikut terkirim.">
        {contacts.length > 0 && (
          <ul className="mb-6 divide-y divide-line border-y border-line">
            {contacts.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center gap-3 py-3">
                <div className="min-w-40 flex-1"><p className="font-medium">{c.name}</p><p className="text-[15px] text-muted">{c.relation && `${c.relation}, `}+{c.phone}</p></div>
                <a className="btn btn-secondary" href={waLink(text ?? 'Saya butuh bantuan. Tolong segera hubungi saya.', c.phone)} target="_blank" rel="noreferrer">WhatsApp</a>
                <a className="btn btn-primary" href={`tel:+${c.phone}`}>Telepon</a>
                <DeleteButton onDelete={() => setContacts((l) => l.filter((x) => x.id !== c.id))} />
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={add} className="grid items-end gap-3 md:grid-cols-[1fr_1fr_1fr_auto]">
          <Field label="Nama"><input name="name" className="input" required maxLength={60} autoComplete="off" /></Field>
          <Field label="Hubungan"><input name="relation" className="input" maxLength={40} placeholder="Ibu, tetangga" autoComplete="off" /></Field>
          <Field label="Nomor HP"><input name="phone" type="tel" className="input" required placeholder="0812…" autoComplete="off" /></Field>
          <button className="btn btn-secondary">Tambah kontak</button>
        </form>
      </Section>
      <Notice>Laporan yang kamu buat di aplikasi ini tidak otomatis sampai ke petugas. Untuk keadaan darurat, selalu telepon.</Notice>
    </Page>
  )
}
