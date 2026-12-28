import { at } from './format'
import { NONE } from './reports'
import { uid, useStore } from './store'

export const EVENT_TYPES = { umum: 'Umum', keluarga: 'Keluarga', kesehatan: 'Kesehatan', sekolah: 'Sekolah', kota: 'Kegiatan kota' }

// Hanya hari yang tanggalnya tetap setiap tahun.
export const FIXED_DAYS = {
  '01-01': 'Tahun Baru', '05-01': 'Hari Buruh', '06-01': 'Hari Lahir Pancasila', '08-17': 'Hari Kemerdekaan', '10-17': 'Hari Jadi Kota Tasikmalaya', '12-25': 'Natal',
}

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
