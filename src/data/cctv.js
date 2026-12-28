import { B, live } from '../lib/lang'

// Kamera ATCS Kota Tasikmalaya, diputar lewat proxy /api/cctv (lihat vercel.json).
// Titik diperkirakan dari OpenStreetMap. Kamera tanpa titik belum ketemu lokasinya.
export const CAMERAS = live([
  { id: 'simpanglima', name: 'Simpang Lima', point: [-7.31997, 108.21992] },
  { id: 'masjidagungptz', name: 'Masjid Agung', point: [-7.32607, 108.21996] },
  { id: 'alunalunarahotista', name: B('Alun-Alun arah Otista', 'Alun-Alun towards Otista'), point: [-7.32618, 108.22426] },
  { id: 'nagarawangi', name: B('Simpang Nagarawangi', 'Nagarawangi Junction'), point: [-7.33386, 108.21705] },
  { id: 'rancabangoptz', name: B('Simpang Rancabango', 'Rancabango Junction') },
  { id: 'padayunganarahkawalu', name: B('Simpang Padayungan arah Kawalu', 'Padayungan Junction towards Kawalu') },
  { id: 'sutisnasenjaya', name: B('Simpang Sutisna Senjaya', 'Sutisna Senjaya Junction'), point: [-7.32833, 108.23043] },
])
export const streamUrl = (id) => `/api/cctv/${id}.m3u8`
