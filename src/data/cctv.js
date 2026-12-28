// Kamera ATCS Kota Tasikmalaya, diputar lewat proxy /api/cctv (lihat vercel.json).
export const CAMERAS = [
  { id: 'simpanglima', name: 'Simpang Lima' },
  { id: 'masjidagungptz', name: 'Masjid Agung' },
  { id: 'alunalunarahotista', name: 'Alun-Alun arah Otista' },
  { id: 'nagarawangi', name: 'Simpang Nagarawangi' },
  { id: 'rancabangoptz', name: 'Simpang Rancabango' },
  { id: 'padayunganarahkawalu', name: 'Simpang Padayungan arah Kawalu' },
  { id: 'sutisnasenjaya', name: 'Simpang Sutisna Senjaya' },
]
export const streamUrl = (id) => `/api/cctv/${id}.m3u8`
