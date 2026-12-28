import { Check, X } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStage } from '../lib/useScene'
import StageTools from './StageTools'
import { L } from '../lib/lang'

const TONES = {
  neutral: 'bg-wash text-muted', brand: 'bg-brand-soft text-brand', ok: 'bg-ok-soft text-ok',
  warn: 'bg-warn-soft text-warn', danger: 'bg-danger-soft text-danger',
}

export function Badge({ tone = 'neutral', children }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[13px] font-medium ${TONES[tone]}`}>{children}</span>
}

const STAGE = { sm: 'h-[40svh] min-h-72', md: 'h-[60svh] min-h-96', lg: 'h-[72svh] min-h-110' }

// Panggung kota 3D di atas, isi layanan di bawahnya.
export function Page({ title, lead, actions, children, size = 'md', stage: extra }) {
  const stage = useStage()
  useEffect(() => { document.title = `${title} | Tasikmalaya Smart City` }, [title])
  return (
    <div>
      <div ref={stage} data-stage className={`pointer-events-none relative flex flex-col justify-end ${STAGE[size]}`}>
        <div className="scrim absolute inset-x-0 bottom-0 h-64" />
        <StageTools />
        <header className="relative mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 pb-7 sm:px-6 md:flex-row md:items-end md:justify-between">
          <div data-reserve className="max-w-xl">
            <h1 className="text-[36px] leading-[1.08] font-medium md:text-[54px]">{title}</h1>
            {lead && <p className="mt-2 text-[17px] leading-relaxed text-[#d6d4cf]">{lead}</p>}
          </div>
          {(actions || extra) && <div data-reserve className="pointer-events-auto flex flex-wrap items-center gap-2">{extra}{actions}</div>}
        </header>
      </div>
      <div className="relative bg-night">
        <div className="mx-auto w-full max-w-6xl space-y-14 px-4 pt-4 pb-20 sm:px-6">{children}</div>
      </div>
    </div>
  )
}

export function Section({ title, note, action, children, id }) {
  return (
    <section id={id}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="max-w-2xl">
          <h2 className="text-xl font-semibold">{title}</h2>
          {note && <p className="mt-1 text-[15px] text-muted">{note}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

export function Field({ label, hint, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-[15px] font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-sm text-muted">{hint}</span>}
    </label>
  )
}

export function Dialog({ open, onClose, title, children, wide }) {
  const ref = useRef(null)
  const titleId = useId()
  useEffect(() => {
    const el = ref.current
    if (open && !el.open) el.showModal()
    if (!open && el.open) el.close()
  }, [open])
  return (
    <dialog
      ref={ref} aria-labelledby={titleId}
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onMouseDown={(e) => { if (e.target === ref.current) onClose() }}
      className={`m-auto max-h-[92dvh] w-[calc(100%-1.5rem)] overflow-y-auto rounded-3xl border border-line bg-panel p-0 text-ink ${wide ? 'max-w-3xl' : 'max-w-lg'}`}
    >
      {open && (
        <div className="p-5 sm:p-7">
          <div className="mb-5 flex items-start justify-between gap-4">
            <h2 id={titleId} className="text-xl font-semibold">{title}</h2>
            <button type="button" className="btn-icon -mt-1.5 -mr-2" onClick={onClose} aria-label={L('Tutup', 'Close')}><X size={20} /></button>
          </div>
          {children}
        </div>
      )}
    </dialog>
  )
}

export function Segmented({ value, onChange, options, label }) {
  return (
    <div role="group" aria-label={label} className="flex max-w-full gap-1 overflow-x-auto rounded-full border border-line bg-black/60 p-1">
      {options.map(([id, text]) => (
        <button
          key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)}
          className={`min-h-10 flex-1 rounded-full px-4 text-[15px] font-medium whitespace-nowrap transition-colors md:min-h-8 ${value === id ? 'bg-ink text-black' : 'text-muted hover:text-ink'}`}
        >
          {text}
        </button>
      ))}
    </div>
  )
}

export function Empty({ children, action }) {
  return (
    <div className="flex flex-col items-start gap-4 rounded-xl bg-wash px-5 py-7">
      <p className="max-w-prose text-[15px] text-muted">{children}</p>
      {action}
    </div>
  )
}

export function Notice({ tone = 'neutral', children, action }) {
  return (
    <div className={`flex flex-col gap-3 rounded-xl px-4 py-3.5 text-[15px] leading-relaxed sm:flex-row sm:items-center sm:justify-between ${TONES[tone]}`}>
      <div className="max-w-prose">{children}</div>
      {action}
    </div>
  )
}

export function Stats({ items }) {
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-6 border-y border-line py-5 md:flex md:gap-0">
      {items.map(([label, value, sub]) => (
        <div key={label} className="md:flex-1 md:border-l md:border-line md:pl-6 md:first:border-0 md:first:pl-0">
          <dt className="text-[15px] text-muted">{label}</dt>
          <dd className="mt-0.5 text-2xl font-semibold tracking-tight">{value}</dd>
          {sub && <dd className="text-sm text-muted">{sub}</dd>}
        </div>
      ))}
    </dl>
  )
}

// Dua ketukan untuk menghapus, tanpa dialog yang memutus alur.
export function DeleteButton({ onDelete, label = L('Hapus', 'Delete'), className = 'btn btn-ghost text-danger! hover:bg-danger-soft!' }) {
  const [armed, setArmed] = useState(false)
  useEffect(() => {
    if (!armed) return
    const id = setTimeout(() => setArmed(false), 4000)
    return () => clearTimeout(id)
  }, [armed])
  return (
    <button type="button" className={className} onClick={() => (armed ? onDelete() : setArmed(true))}>
      {armed ? L('Yakin hapus?', 'Sure, delete?') : label}
    </button>
  )
}

export function CheckRow({ checked, onChange, children, extra }) {
  return (
    <li className="flex items-center gap-2">
      <label className="flex min-h-12 flex-1 cursor-pointer items-center gap-3 py-2">
        <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
        <span aria-hidden="true" className={`grid size-5.5 shrink-0 place-items-center rounded-md border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand ${checked ? 'border-brand bg-brand text-night' : 'border-[#5a5a5e] bg-field'}`}>
          {checked && <Check size={15} strokeWidth={3} />}
        </span>
        <span className={checked ? 'text-muted' : ''}>{children}</span>
      </label>
      {extra}
    </li>
  )
}

export function Progress({ value, max, label }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-raised" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value}>
      <div className="h-full rounded-full bg-gold transition-[width] duration-300" style={{ width: `${max ? (value / max) * 100 : 0}%` }} />
    </div>
  )
}

export function MoreLink({ to, children }) {
  return <Link to={to} className="link text-[15px]">{children}</Link>
}

export function LoadState({ failed, children }) {
  return (
    <div className="rounded-xl bg-wash px-5 py-10 text-[15px] text-muted" role="status">
      {failed ? children ?? L('Data belum bisa diambil. Periksa koneksi internet, lalu tekan Perbarui.', 'The data could not be loaded. Check your internet connection, then press Refresh.') : L('Mengambil data…', 'Loading…')}
    </div>
  )
}
