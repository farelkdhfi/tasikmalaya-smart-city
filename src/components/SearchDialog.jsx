import { Search } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { searchServices } from '../data/services'
import { L } from '../lib/lang'

export default function SearchBody({ onClose }) {
  const [q, setQ] = useState('')
  const [index, setIndex] = useState(0)
  const go = useNavigate()
  const results = searchServices(q)
  const ask = q.trim() ? [{ to: `/virtual-assistant?q=${encodeURIComponent(q.trim())}`, label: L(`Tanya asisten: "${q.trim()}"`, `Ask the assistant: "${q.trim()}"`), desc: L('Jawaban dari asisten kota', 'An answer from the city assistant') }] : []
  const rows = [...results, ...ask]
  const active = Math.min(index, rows.length - 1)

  const open = (row) => { onClose(); go(row.to) }
  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setIndex(Math.min(active + 1, rows.length - 1)) }
    if (e.key === 'ArrowUp') { e.preventDefault(); setIndex(Math.max(active - 1, 0)) }
    if (e.key === 'Enter' && rows[active]) { e.preventDefault(); open(rows[active]) }
  }

  return (
    <div>
      <div className="relative">
        <Search size={18} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
        <input autoFocus className="input pl-10" value={q} onKeyDown={onKeyDown} aria-label={L('Cari layanan', 'Search services')}
          onChange={(e) => { setQ(e.target.value); setIndex(0) }} placeholder={L('Misalnya imunisasi, lampu mati, gempa', 'For example vaccines, street light, earthquake')} />
      </div>
      <ul className="-mx-2 mt-3 max-h-[55dvh] overflow-y-auto">
        {rows.map((r, i) => (
          <li key={r.to}>
            <button type="button" onClick={() => open(r)} onMouseMove={() => setIndex(i)}
              className={`w-full rounded-2xl px-4 py-2.5 text-left ${i === active ? 'bg-brand-soft' : ''}`}>
              <span className="block font-medium">{r.label}</span>
              <span className="block text-[15px] text-muted">{r.desc}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
