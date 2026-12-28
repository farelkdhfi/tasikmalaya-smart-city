import { useState } from 'react'
import { time } from '../lib/format'
import { sky } from '../lib/weather'

// Suhu 24 jam ke depan. Geser untuk membaca jam tertentu.
export default function DayRidge({ hours }) {
  const [i, setI] = useState(0)
  const at = Math.min(i, hours.length - 1)
  const temps = hours.map((h) => h.temp)
  const lo = Math.min(...temps) - 1.5
  const hi = Math.max(...temps)
  const x = (k) => (k / (hours.length - 1)) * 1000
  const y = (t) => 150 - ((t - lo) / (hi - lo)) * 135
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

  return (
    <div>
      <p className="text-[17px]" aria-live="polite">
        <span className="font-semibold">Pukul {time(h.t)}</span>
        <span className="text-muted">: {Math.round(h.temp)}°, {sky(h.code).toLowerCase()}, peluang hujan {h.chance}%</span>
      </p>
      <div className="relative mt-4 h-40 focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-brand">
        <svg viewBox="0 0 1000 150" preserveAspectRatio="none" className="size-full" aria-hidden="true">
          <path d={`${path} L1000,150 L0,150 Z`} fill="#e9effa" />
          <path d={path} fill="none" stroke="#143f8c" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
        <span aria-hidden="true" className="absolute inset-y-0 w-px bg-ink/40" style={{ left }} />
        <span aria-hidden="true" className="absolute size-3 -translate-1/2 rounded-full border-2 border-white bg-brand" style={{ left, top: `${(y(h.temp) / 150) * 100}%` }} />
        <input type="range" min={0} max={hours.length - 1} value={at} onChange={(e) => setI(Number(e.target.value))}
          onPointerMove={(e) => {
            if (e.pointerType !== 'mouse') return
            const r = e.currentTarget.getBoundingClientRect()
            setI(Math.max(0, Math.min(hours.length - 1, Math.round(((e.clientX - r.left) / r.width) * (hours.length - 1)))))
          }}
          aria-label="Pilih jam" aria-valuetext={`Pukul ${time(h.t)}, ${Math.round(h.temp)} derajat`} className="absolute inset-0 size-full cursor-ew-resize opacity-0" />
      </div>
      <div className="mt-2 flex justify-between text-sm text-muted" aria-hidden="true">
        {[0, 6, 12, 18, hours.length - 1].map((k) => <span key={k}>{time(hours[k].t)}</span>)}
      </div>
    </div>
  )
}
