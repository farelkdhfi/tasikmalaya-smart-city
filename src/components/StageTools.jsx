import { Minus, Plus } from 'lucide-react'
import { useStore } from '../lib/store'
import { zoom } from '../world/bridge'
import { L } from '../lib/lang'

const LINK = 'pointer-events-auto hover:text-ink'

export default function StageTools() {
  const [lite] = useStore('lite', false)
  if (lite) return null
  return (
    <div data-reserve className="absolute top-3 right-3 z-10 flex flex-col items-end gap-2 sm:right-5">
      <div className="glass pointer-events-auto hidden flex-col rounded-full border border-line sm:flex">
        <button type="button" className="btn-icon" onClick={() => zoom(0.75)} aria-label={L('Perbesar kota', 'Zoom city in')}><Plus size={18} /></button>
        <button type="button" className="btn-icon" onClick={() => zoom(1.33)} aria-label={L('Perkecil kota', 'Zoom city out')}><Minus size={18} /></button>
      </div>
      <p className="glass rounded-full px-2.5 py-0.5 text-right text-xs text-muted">
        <a className={LINK} href="https://openfreemap.org" target="_blank" rel="noreferrer">OpenFreeMap</a>{' '}
        <a className={LINK} href="https://www.openmaptiles.org/" target="_blank" rel="noreferrer">© OpenMapTiles</a>{' '}
        <a className={LINK} href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a>
      </p>
    </div>
  )
}
