import { Phone } from 'lucide-react'
import { CONTACTS } from '../data/contacts'
import { L } from '../lib/lang'

export default function CallList({ ids }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {ids.map((id) => CONTACTS[id]).map((c) => (
        <li key={c.tel} className="flex items-center gap-4 py-4 sm:gap-5">
          <span className="w-12 shrink-0 text-2xl font-semibold tracking-tight">{c.tel}</span>
          <div className="min-w-0 flex-1">
            <p className="font-medium">{c.name}</p>
            <p className="text-[15px] text-muted">{c.note}</p>
            {c.wa && <a className="link mt-1 inline-block text-[15px]" href={`https://wa.me/${c.wa}`} target="_blank" rel="noreferrer">{L('Kirim WhatsApp', 'Send WhatsApp')}</a>}
          </div>
          <a className="btn btn-danger shrink-0" href={`tel:${c.tel}`} aria-label={L(`Telepon ${c.tel}`, `Call ${c.tel}`)}><Phone size={18} /><span className="hidden sm:inline">{L('Telepon ', 'Call ')}{c.tel}</span></a>
        </li>
      ))}
    </ul>
  )
}
