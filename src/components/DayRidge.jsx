import { useState } from 'react'
import { time } from '../lib/format'
import { sky } from '../lib/weather'

// Garis suhu 24 jam. Menggesernya ikut mengubah langit dan cuaca kota 3D.
export default function DayRidge({ hours, onSelect }) {
  const [i, setI] = useState(0)
  const at = Math.min(i, hours.length - 1)
  const temps = hours.map((h) => h.temp)
  const lo = Math.min(...temps) - 1.5
  const hi = Math.max(...temps)
  const x = (k) => (k / (hours.length - 1)) * 1000
  const y = (t) => 90 - ((t - lo) / (hi - lo)) * 78
  const pts = hours.map((h, k) => [x(k), y(h.temp)])
  const path = pts.reduce((d, [px, py], k) => {
    if (!k) return `M${px},${py}`
    const [ax, ay] = pts[k - 2] ?? pts[k - 1]
    const [bx, by] = pts[k - 1]
    const [cx, cy] = pts[k + 1] ?? pts[k]
    return `${d} C${bx + (px - ax) / 6},${by + (py - ay) / 6} ${px - (cx - bx) / 6},${py - (cy - by) / 6} ${px},${py}`
  }, '')
  const h = hours[at]
  const left = `${(at / (hours.length - 1)) * 100}%`
  const pick = (k) => { setI(k); onSelect?.(k ? hours[k] : null) }

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6">
        <p className="text-[17px]" aria-live="polite">
          <span className="font-display font-semibold text-gold">{at ? `Pukul ${time(h.t)}` : 'Sekarang'}</span>
          <span>: {Math.round(h.temp)}°, {sky(h.code).toLowerCase()}, peluang hujan {h.chance}%</span>
        </p>
        {at > 0 ? <button type="button" className="link pointer-events-auto text-[15px]" onClick={() => pick(0)}>Kembali ke sekarang</button> : <p className="hidden text-[15px] text-muted sm:block">Geser garis ini untuk melihat kota beberapa jam lagi.</p>}
      </div>
      <div className="pointer-events-auto relative mt-2 h-20 focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-gold">
        <svg viewBox="0 0 1000 90" preserveAspectRatio="none" className="size-full" aria-hidden="true">
          <path d={`${path} L1000,90 L0,90 Z`} fill="#57b8ff" fillOpacity="0.16" />
          <path d={path} fill="none" stroke="#8bcfff" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
        <span aria-hidden="true" className="absolute inset-y-0 w-px bg-gold/70" style={{ left }} />
        <span aria-hidden="true" className="absolute size-4 -translate-1/2 rounded-full border-2 border-night bg-gold" style={{ left, top: `${(y(h.temp) / 90) * 100}%` }} />
        <input type="range" min={0} max={hours.length - 1} value={at} onChange={(e) => pick(Number(e.target.value))}
          aria-label="Pilih jam" aria-valuetext={`Pukul ${time(h.t)}, ${Math.round(h.temp)} derajat`} className="absolute inset-0 size-full cursor-ew-resize opacity-0" />
      </div>
      <div className="mt-1.5 flex justify-between text-sm text-muted" aria-hidden="true">
        {[0, 6, 12, 18, hours.length - 1].map((k) => <span key={k}>{time(hours[k].t)}</span>)}
      </div>
    </div>
  )
}
