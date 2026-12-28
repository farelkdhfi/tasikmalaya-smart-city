import { date, time } from './format'
import { mapsLink } from './geo'
import { uid, useStore } from './store'

export const NONE = []

export const CATEGORIES = {
  jalan: { label: 'Jalan dan lampu rusak' },
  lalin: { label: 'Kecelakaan atau kemacetan' },
  sampah: { label: 'Sampah menumpuk' },
  keamanan: { label: 'Gangguan keamanan' },
  kebakaran: { label: 'Kebakaran' },
  bencana: { label: 'Banjir, longsor, pohon tumbang' },
  anak: { label: 'Keselamatan anak' },
  lain: { label: 'Lainnya' },
}

export const STATUS = {
  draf: { label: 'Belum disampaikan', tone: 'warn' },
  kirim: { label: 'Sudah disampaikan', tone: 'brand' },
  selesai: { label: 'Selesai', tone: 'ok' },
}

export function useReports() {
  const [reports, set] = useStore('reports', NONE)
  return {
    reports,
    add: (r) => {
      const item = { id: uid(), status: 'draf', at: Date.now(), log: [{ at: Date.now(), text: 'Laporan dibuat' }], ...r }
      return set((list) => [item, ...list]) ? item : null
    },
    edit: (id, patch) => set((list) => list.map((r) => (r.id === id ? { ...r, ...patch } : r))),
    setStatus: (id, status) => set((list) => list.map((r) => (r.id === id
      ? { ...r, status, log: [...r.log, { at: Date.now(), text: STATUS[status].label }] } : r))),
    remove: (id) => set((list) => list.filter((r) => r.id !== id)),
  }
}

export const reportText = (r) => [
  `Laporan warga: ${r.title}`,
  `Jenis: ${CATEGORIES[r.category].label}`,
  `Waktu: ${date(r.at)} pukul ${time(r.at)}`,
  r.place && `Lokasi: ${r.place}`,
  r.point && `Peta: ${mapsLink(r.point)}`,
  r.desc && `\n${r.desc}`,
].filter(Boolean).join('\n')
