// Kamera ATCS Kota Tasikmalaya, diputar lewat proxy /api/cctv (lihat vercel.json).
// Titik diperkirakan dari OpenStreetMap. Kamera tanpa titik belum ketemu lokasinya.
export const CAMERAS = [
  { id: 'simpanglima', name: 'Simpang Lima', point: [-7.31997, 108.21992] },
  { id: 'masjidagungptz', name: 'Masjid Agung', point: [-7.32607, 108.21996] },
  { id: 'alunalunarahotista', name: 'Alun-Alun arah Otista', point: [-7.32618, 108.22426] },
  { id: 'nagarawangi', name: 'Simpang Nagarawangi', point: [-7.33386, 108.21705] },
  { id: 'rancabangoptz', name: 'Simpang Rancabango' },
  { id: 'padayunganarahkawalu', name: 'Simpang Padayungan arah Kawalu' },
  { id: 'sutisnasenjaya', name: 'Simpang Sutisna Senjaya', point: [-7.32833, 108.23043] },
]
export const streamUrl = (id) => `/api/cctv/${id}.m3u8`
