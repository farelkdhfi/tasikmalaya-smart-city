import { toast } from './toast'
import { L } from './lang'

export function download(name, content, type = 'text/plain') {
  const blob = content instanceof Blob ? content : new Blob([content], { type: `${type};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}

export function downloadCsv(name, header, rows) {
  // Awalan apostrof mencegah isi sel dibaca sebagai rumus oleh spreadsheet.
  const cell = (v) => {
    const s = String(v ?? '')
    return `"${(typeof v === 'string' && /^[=+\-@]/.test(s) ? `'${s}` : s).replaceAll('"', '""')}"`
  }
  download(name, '\ufeff' + [header, ...rows].map((r) => r.map(cell).join(',')).join('\r\n'), 'text/csv')
}

const stamp = (d) => new Date(d).toISOString().replace(/[-:]|\.\d{3}/g, '')
const esc = (s = '') => String(s).replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n')

export function downloadIcs(name, events) {
  const body = events.flatMap((e) => [
    'BEGIN:VEVENT', `UID:${e.id}@tasikmalaya-smart-city`, `DTSTAMP:${stamp(Date.now())}`,
    `DTSTART:${stamp(e.start)}`, `DTEND:${stamp(e.end ?? new Date(e.start).getTime() + 36e5)}`,
    `SUMMARY:${esc(e.title)}`, e.place && `LOCATION:${esc(e.place)}`, e.note && `DESCRIPTION:${esc(e.note)}`,
    e.rrule && `RRULE:${e.rrule}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(e.title)}`, 'TRIGGER:-PT1H', 'END:VALARM', 'END:VEVENT',
  ].filter(Boolean))
  download(name, ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Tasikmalaya Smart City//ID', ...body, 'END:VCALENDAR'].join('\r\n'), 'text/calendar')
}

export function shrinkImage(file, max = 900) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * scale)
      c.height = Math.round(img.height * scale)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      resolve(c.toDataURL('image/jpeg', 0.7))
    }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error(L('Gambar tidak bisa dibaca. Coba foto JPG atau PNG.', 'The image could not be read. Try a JPG or PNG photo.'))) }
    img.src = url
  })
}

export async function copy(text) {
  try {
    await navigator.clipboard.writeText(text)
    toast(L('Teks disalin', 'Text copied'))
  } catch {
    toast(L('Browser menolak akses papan klip. Pilih teksnya lalu salin manual.', 'The browser blocked the clipboard. Select the text and copy it yourself.'), 'danger')
  }
}

export async function share(title, text) {
  if (!navigator.share) return copy(text)
  try { await navigator.share({ title, text }) } catch (e) { if (e.name !== 'AbortError') copy(text) }
}

export const waLink = (text, phone = '') => `https://wa.me/${phone}?text=${encodeURIComponent(text)}`
