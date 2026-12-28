import { at } from './format'
import { NONE } from './reports'
import { uid, useStore } from './store'
import { B, live } from './lang'

export const EVENT_TYPES = live({ umum: B('Umum', 'General'), keluarga: B('Keluarga', 'Family'), kesehatan: B('Kesehatan', 'Health'), sekolah: B('Sekolah', 'School'), kota: B('Kegiatan kota', 'City event') })

// Hanya hari yang tanggalnya tetap setiap tahun.
export const FIXED_DAYS = live({
  '01-01': B('Tahun Baru', 'New Year\'s Day'), '05-01': B('Hari Buruh', 'Labour Day'), '06-01': B('Hari Lahir Pancasila', 'Pancasila Day'), '08-17': B('Hari Kemerdekaan', 'Independence Day'), '10-17': B('Hari Jadi Kota Tasikmalaya', 'Tasikmalaya City Anniversary'), '12-25': B('Natal', 'Christmas'),
})

export const eventStart = (e) => at(e.date, e.time || '08:00')
export const toIcs = (e) => ({ id: e.id, title: e.title, place: e.place, note: e.note, start: eventStart(e) })

export function useEvents() {
  const [events, set] = useStore('events', NONE)
  return {
    events,
    save: (e) => set((l) => (e.id ? l.map((x) => (x.id === e.id ? e : x)) : [...l, { ...e, id: uid() }])),
    remove: (id) => set((l) => l.filter((x) => x.id !== id)),
  }
}
