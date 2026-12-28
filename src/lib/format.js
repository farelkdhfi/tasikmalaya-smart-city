import { useEffect, useState } from 'react'
import { getLang, L, locale } from './lang'

const TZ = 'Asia/Jakarta'
// Pemformat dibuat untuk kedua bahasa, lalu dipilih saat dipakai.
const both = (create) => { const f = { id: create('id-ID'), en: create('en-GB') }; return { format: (...args) => f[getLang()].format(...args) } }
export const dateFormat = (opts) => both((l) => new Intl.DateTimeFormat(l, { timeZone: TZ, ...opts }))
const make = dateFormat
const fDate = make({ day: 'numeric', month: 'long', year: 'numeric' })
const fShort = make({ day: 'numeric', month: 'short' })
const fTime = make({ hour: '2-digit', minute: '2-digit' })
const fDay = make({ weekday: 'long' })
const fFull = make({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const iso = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' })
const relDays = both((l) => new Intl.RelativeTimeFormat(l))
const rel = both((l) => new Intl.RelativeTimeFormat(l, { numeric: 'auto' }))

export const date = (v) => fDate.format(new Date(v))
export const dateShort = (v) => fShort.format(new Date(v))
export const time = (v) => fTime.format(new Date(v))
export const day = (v) => fDay.format(new Date(v))
export const fullDate = (v) => fFull.format(new Date(v))
export const dateTime = (v) => `${date(v)}, ${time(v)}`
export const isoDay = (v = new Date()) => iso.format(new Date(v))
export const num = (v, digits = 0) => Number(v).toLocaleString(locale(), { maximumFractionDigits: digits })

// Jam "08:00" ditulis 08.00 dalam bahasa Indonesia.
export const clock = (t) => (getLang() === 'en' ? t : t.replace(':', '.'))

// "2026-12-28" + "14:00" di Tasikmalaya menjadi waktu yang benar di zona mana pun.
export const at = (d, t = '00:00') => new Date(`${d}T${t}:00+07:00`)
export const addDays = (d, n) => isoDay(at(d, '12:00').getTime() + n * 864e5)

export function relative(v, now = Date.now()) {
  const s = (new Date(v) - now) / 1000
  const abs = Math.abs(s)
  if (abs < 60) return L('baru saja', 'just now')
  if (abs < 3600) return rel.format(Math.round(s / 60), 'minute')
  if (abs < 86400) return rel.format(Math.round(s / 3600), 'hour')
  const days = Math.round(s / 86400)
  return Math.abs(days) < 2 ? rel.format(days, 'day') : relDays.format(days, 'day')
}

export function monthsBetween(from, to = isoDay()) {
  const [y1, m1, d1] = from.split('-').map(Number)
  const [y2, m2, d2] = to.split('-').map(Number)
  return (y2 - y1) * 12 + (m2 - m1) - (d2 < d1 ? 1 : 0)
}

export function ageText(birth) {
  const m = monthsBetween(birth)
  if (m < 1) return L('kurang dari 1 bulan', 'less than 1 month')
  if (m < 24) return L(`${m} bulan`, `${m} months`)
  const years = Math.floor(m / 12)
  return m % 12 ? L(`${years} tahun ${m % 12} bulan`, `${years} years ${m % 12} months`) : L(`${years} tahun`, `${years} years`)
}

export function useNow(interval = 60e3) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), interval)
    return () => clearInterval(id)
  }, [interval])
  return now
}
