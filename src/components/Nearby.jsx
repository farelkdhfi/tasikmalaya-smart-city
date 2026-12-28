import { LocateFixed } from 'lucide-react'
import { useMemo, useState } from 'react'
import { directionsLink, distanceKm, kmText, locate } from '../lib/geo'
import { useScene } from '../lib/useScene'
import { toast } from '../lib/toast'
import { flyTo, pulse } from '../world/bridge'
import MapView from './MapView'
import { Section } from './ui'
import { L } from '../lib/lang'

export default function Nearby({ title, places, moreQuery, tone = 'brand' }) {
  const [me, setMe] = useState(null)
  const [busy, setBusy] = useState(false)

  const list = useMemo(() => places
    .map((p) => ({ ...p, km: me ? distanceKm(me, p.point) : null }))
    .sort((a, b) => (me ? a.km - b.km : 0)), [places, me])
  const markers = useMemo(() => [
    ...places.map((p) => ({ id: p.name, point: p.point, label: p.name })),
    ...(me ? [{ id: 'me', point: me, label: L('Lokasi kamu', 'Your location'), tone: 'danger' }] : []),
  ], [places, me])

  useScene(useMemo(() => ({
    markers: [
      ...(me ? [{ id: 'saya', point: me, label: L('Lokasi kamu', 'Your location'), tone: 'gold' }] : []),
      ...list.map((p) => ({ id: p.name, point: p.point, label: p.name, sub: p.km === null ? '' : kmText(p.km), tone, onClick: () => { flyTo(p.point, 70); pulse(p.point, tone) } })),
    ],
  }), [list, me, tone]))

  const find = async () => {
    setBusy(true)
    try { setMe((await locate()).point) } catch (e) { toast(e.message, 'danger') }
    setBusy(false)
  }

  return (
    <Section title={title} note={me ? L('Diurutkan dari yang terdekat, dihitung garis lurus.', 'Sorted by straight-line distance, nearest first.') : L('Pakai lokasi kamu untuk mengurutkan dari yang terdekat.', 'Use your location to sort by nearest.')}
      action={<button type="button" className="btn btn-secondary" onClick={find} disabled={busy}><LocateFixed size={17} />{busy ? L('Membaca lokasi…', 'Reading location…') : L('Urutkan dari lokasi saya', 'Sort by my location')}</button>}>
      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <ul className="divide-y divide-line border-y border-line lg:max-h-105 lg:overflow-y-auto">
          {list.map((p) => (
            <li key={p.name} className="flex items-center justify-between gap-4 py-3">
              <div>
                <p className="font-medium">{p.name}</p>
                <p className="text-[15px] text-muted">{p.km !== null && `${kmText(p.km)}, `}{p.address}</p>
              </div>
              <a className="btn btn-ghost" href={directionsLink(p.point)} target="_blank" rel="noreferrer">{L('Petunjuk arah', 'Directions')}</a>
            </li>
          ))}
        </ul>
        <MapView markers={markers} fit className="h-80 lg:h-105" label={L(`Peta ${title.toLowerCase()}`, `Map: ${title.toLowerCase()}`)} />
      </div>
      {moreQuery && (
        <p className="mt-3 text-[15px] text-muted">{L('Daftar ini belum lengkap. ', 'This list is not complete. ')}<a className="link" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/${encodeURIComponent(moreQuery)}`}>{L('Cari ', 'Search ')}{moreQuery}{L(' di Google Maps', ' on Google Maps')}</a></p>
      )}
    </Section>
  )
}
