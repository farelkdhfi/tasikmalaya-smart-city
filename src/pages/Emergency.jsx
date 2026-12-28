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
import { L } from '../lib/lang'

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
    ? { markers: [{ id: 'saya', point: here.point, label: L('Lokasi kamu', 'Your location'), sub: here.place.split(',')[0], tone: 'danger' }], pulse: { point: here.point, tone: 'danger' } }
    : { pulse: { point: [-7.3275, 108.2207], tone: 'danger' } }), [here]))
  const text = here && L(`Saya butuh bantuan. Lokasi saya${here.place ? ` di ${here.place}` : ''}: ${mapsLink(here.point)} (${dateTime(here.at)})`, `I need help. My location${here.place ? ` di ${here.place}` : ''}: ${mapsLink(here.point)} (${dateTime(here.at)})`)

  const add = (e) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const phone = cleanPhone(f.get('phone'))
    if (phone.length < 8) return toast(L('Nomor telepon terlalu pendek.', 'The phone number is too short.'), 'danger')
    if (setContacts((l) => [...l, { id: uid(), name: f.get('name').trim(), relation: f.get('relation').trim(), phone }])) {
      e.currentTarget.reset()
      toast(L('Kontak disimpan', 'Contact saved'))
    }
  }

  return (
    <Page size="sm" title={L('Darurat', 'Emergency')} lead={L('Ada yang terancam bahaya? Telepon 112 sekarang. Sebutkan lokasi lebih dulu, lalu kejadiannya.', 'Is anyone in danger? Call 112 now. Give the location first, then what happened.')}>
      <CallList ids={['gece', 'medis', 'polisi', 'damkar', 'sapa']} />
      <Section title={L('Lokasi saya', 'My location')} note={L('Bacakan ke petugas atau kirim ke keluarga.', 'Read it to the operator or send it to family.')}
        action={<button type="button" className="btn btn-primary" onClick={find} disabled={busy}><LocateFixed size={17} />{busy ? L('Membaca lokasi…', 'Reading location…') : here ? L('Perbarui lokasi', 'Update location') : L('Tampilkan lokasi saya', 'Show my location')}</button>}>
        {here ? (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-4">
              <p className="text-xl leading-snug font-semibold">{here.place || L('Mencari nama jalan…', 'Finding the street name…')}</p>
              <p className="text-muted">{here.point[0].toFixed(5)}, {here.point[1].toFixed(5)}{L('. Ketepatan sekitar ', '. Accurate to about ')}{here.accuracy}{L(' meter.', ' metres.')}</p>
              <div className="flex flex-wrap gap-2">
                <a className="btn btn-primary" href={waLink(text)} target="_blank" rel="noreferrer">{L('Kirim lewat WhatsApp', 'Send by WhatsApp')}</a>
                <button type="button" className="btn btn-secondary" onClick={() => copy(text)}><Copy size={16} />{L('Salin', 'Copy')}</button>
                <a className="btn btn-ghost" href={mapsLink(here.point)} target="_blank" rel="noreferrer">{L('Buka di Google Maps', 'Open in Google Maps')}</a>
              </div>
            </div>
            <MapView picked={here.point} center={here.point} zoom={16} className="h-64" label={L('Peta lokasi saya', 'Map of my location')} />
          </div>
        ) : <Empty>{L('Lokasi hanya dibaca saat tombolnya ditekan. Koordinatnya dikirim ke OpenStreetMap untuk mencari nama jalan.', 'Your location is only read when you press the button. The coordinates are sent to OpenStreetMap to find the street name.')}</Empty>}
      </Section>
      <Section title={L('Kontak keluarga', 'Family contacts')} note={L('Hubungi orang terdekat dengan satu ketukan. Kalau lokasi sudah tampil, tautannya ikut terkirim.', 'Reach the people closest to you in one tap. If your location is showing, the link is included.')}>
        {contacts.length > 0 && (
          <ul className="mb-6 divide-y divide-line border-y border-line">
            {contacts.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center gap-3 py-3">
                <div className="min-w-40 flex-1"><p className="font-medium">{c.name}</p><p className="text-[15px] text-muted">{c.relation && `${c.relation}, `}+{c.phone}</p></div>
                <a className="btn btn-secondary" href={waLink(text ?? L('Saya butuh bantuan. Tolong segera hubungi saya.', 'I need help. Please call me right away.'), c.phone)} target="_blank" rel="noreferrer">WhatsApp</a>
                <a className="btn btn-primary" href={`tel:+${c.phone}`}>{L('Telepon', 'Call')}</a>
                <DeleteButton onDelete={() => setContacts((l) => l.filter((x) => x.id !== c.id))} />
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={add} className="grid items-end gap-3 md:grid-cols-[1fr_1fr_1fr_auto]">
          <Field label={L('Nama', 'Name')}><input name="name" className="input" required maxLength={60} autoComplete="off" /></Field>
          <Field label={L('Hubungan', 'Relationship')}><input name="relation" className="input" maxLength={40} placeholder={L('Ibu, tetangga', 'Mother, neighbour')} autoComplete="off" /></Field>
          <Field label={L('Nomor HP', 'Phone number')}><input name="phone" type="tel" className="input" required placeholder="0812…" autoComplete="off" /></Field>
          <button className="btn btn-secondary">{L('Tambah kontak', 'Add contact')}</button>
        </form>
      </Section>
      <Notice>{L('Laporan yang kamu buat di aplikasi ini tidak otomatis sampai ke petugas. Untuk keadaan darurat, selalu telepon.', 'Reports you create in this app do not reach officers automatically. In an emergency, always call.')}</Notice>
    </Page>
  )
}
