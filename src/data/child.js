import { B, live } from '../lib/lang'

// Standar Pertumbuhan Anak WHO: [bulan, median, -2 SD]. Panjang badan sampai 23 bulan, tinggi badan mulai 24 bulan.
export const GROWTH = {
  L: {
    weight: [[0, 3.3, 2.5], [1, 4.5, 3.4], [2, 5.6, 4.3], [3, 6.4, 5], [4, 7, 5.6], [5, 7.5, 6], [6, 7.9, 6.4], [9, 8.9, 7.1], [12, 9.6, 7.7], [18, 10.9, 8.8], [24, 12.2, 9.7], [36, 14.3, 11.3], [48, 16.3, 12.7], [60, 18.3, 14.1]],
    height: [[0, 49.9, 46.1], [1, 54.7, 50.8], [2, 58.4, 54.4], [3, 61.4, 57.3], [4, 63.9, 59.7], [5, 65.9, 61.7], [6, 67.6, 63.3], [9, 72, 67.5], [12, 75.7, 71], [18, 82.3, 76.9], [24, 87.1, 81], [36, 96.1, 88.7], [48, 103.3, 94.9], [60, 110, 100.7]],
  },
  P: {
    weight: [[0, 3.2, 2.4], [1, 4.2, 3.2], [2, 5.1, 3.9], [3, 5.8, 4.5], [4, 6.4, 5], [5, 6.9, 5.4], [6, 7.3, 5.7], [9, 8.2, 6.5], [12, 8.9, 7], [18, 10.2, 8.1], [24, 11.5, 9], [36, 13.9, 10.8], [48, 16.1, 12.3], [60, 18.2, 13.7]],
    height: [[0, 49.1, 45.4], [1, 53.7, 49.8], [2, 57.1, 53], [3, 59.8, 55.6], [4, 62.1, 57.8], [5, 64, 59.6], [6, 65.7, 61.2], [9, 70.1, 65.3], [12, 74, 68.9], [18, 80.7, 74.9], [24, 85.7, 79.3], [36, 95.1, 87.4], [48, 102.7, 94.1], [60, 109.4, 99.9]],
  },
}

export function whoAt(table, month) {
  if (month < 0 || month > 60) return null
  const i = table.findIndex(([m]) => m >= month)
  const [m2, a2, b2] = table[i]
  if (m2 === month || i === 0) return { median: a2, low: b2 }
  const [m1, a1, b1] = table[i - 1]
  const f = (month - m1) / (m2 - m1)
  return { median: a1 + (a2 - a1) * f, low: b1 + (b2 - b1) * f }
}

// Jadwal imunisasi rutin Kementerian Kesehatan (kemkes.go.id, 2025).
export const VACCINES = live([
  { id: 'hb0', name: 'Hepatitis B (HB0)', month: 0, when: B('Kurang dari 24 jam', 'Within 24 hours') },
  { id: 'm0', name: B('BCG, polio tetes 1', 'BCG, oral polio 1'), month: 0, when: B('Sebelum 1 bulan', 'Before 1 month') },
  { id: 'm2', name: B('DPT-HB-Hib 1, polio tetes 2, PCV 1, rotavirus 1', 'DPT-HB-Hib 1, oral polio 2, PCV 1, rotavirus 1'), month: 2, when: B('2 bulan', '2 months') },
  { id: 'm3', name: B('DPT-HB-Hib 2, polio tetes 3, PCV 2, rotavirus 2', 'DPT-HB-Hib 2, oral polio 3, PCV 2, rotavirus 2'), month: 3, when: B('3 bulan', '3 months') },
  { id: 'm4', name: B('DPT-HB-Hib 3, polio tetes 4, polio suntik 1, rotavirus 3', 'DPT-HB-Hib 3, oral polio 4, injected polio 1, rotavirus 3'), month: 4, when: B('4 bulan', '4 months') },
  { id: 'm9', name: B('Campak-rubela 1, polio suntik 2', 'Measles-rubella 1, injected polio 2'), month: 9, when: B('9 bulan', '9 months') },
  { id: 'm12', name: 'PCV 3', month: 12, when: B('12 bulan', '12 months') },
  { id: 'm18', name: B('Campak-rubela 2, DPT-HB-Hib 4', 'Measles-rubella 2, DPT-HB-Hib 4'), month: 18, when: B('18 bulan', '18 months') },
])
