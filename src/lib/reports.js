import { date, time } from './format'
import { mapsLink } from './geo'
import { uid, useStore } from './store'
import { B, L, live } from './lang'

export const NONE = []

export const CATEGORIES = live({
  jalan: { label: B('Jalan dan lampu rusak', 'Damaged road or street light') },
  lalin: { label: B('Kecelakaan atau kemacetan', 'Accident or congestion') },
  sampah: { label: B('Sampah menumpuk', 'Piled-up rubbish') },
  keamanan: { label: B('Gangguan keamanan', 'Security problem') },
  kebakaran: { label: B('Kebakaran', 'Fire') },
  bencana: { label: B('Banjir, longsor, pohon tumbang', 'Flood, landslide, fallen tree') },
  anak: { label: B('Keselamatan anak', 'Child safety') },
  lain: { label: B('Lainnya', 'Other') },
})

export const STATUS = live({
  draf: { label: B('Belum disampaikan', 'Not sent'), tone: 'warn' },
  kirim: { label: B('Sudah disampaikan', 'Sent'), tone: 'brand' },
  selesai: { label: B('Selesai', 'Done'), tone: 'ok' },
})

export const logText = (l) => (l.status === 'baru' ? L('Laporan dibuat', 'Report created') : STATUS[l.status]?.label ?? l.text)

export function useReports() {
  const [reports, set] = useStore('reports', NONE)
  return {
    reports,
    add: (r) => {
      const item = { id: uid(), status: 'draf', at: Date.now(), log: [{ at: Date.now(), status: 'baru' }], ...r }
      return set((list) => [item, ...list]) ? item : null
    },
    edit: (id, patch) => set((list) => list.map((r) => (r.id === id ? { ...r, ...patch } : r))),
    setStatus: (id, status) => set((list) => list.map((r) => (r.id === id
      ? { ...r, status, log: [...r.log, { at: Date.now(), status }] } : r))),
    remove: (id) => set((list) => list.filter((r) => r.id !== id)),
  }
}

export const reportText = (r) => [
  L(`Laporan warga: ${r.title}`, `Citizen report: ${r.title}`),
  L(`Jenis: ${CATEGORIES[r.category].label}`, `Type: ${CATEGORIES[r.category].label}`),
  L(`Waktu: ${date(r.at)} pukul ${time(r.at)}`, `Time: ${date(r.at)} at ${time(r.at)}`),
  r.place && L(`Lokasi: ${r.place}`, `Location: ${r.place}`),
  r.point && L(`Peta: ${mapsLink(r.point)}`, `Map: ${mapsLink(r.point)}`),
  r.desc && `\n${r.desc}`,
].filter(Boolean).join('\n')
