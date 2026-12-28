export const GROUPS = [
  {
    id: 'kota', title: 'Kota',
    items: [
      { to: '/Information', label: 'Cuaca dan udara', desc: 'Kondisi sekarang dan prakiraan 7 hari per kecamatan', keys: 'hujan suhu polusi aqi kualitas udara kondisi kota' },
      { to: '/Transport', label: 'Cari rute', desc: 'Jarak, waktu tempuh, dan petunjuk jalan', keys: 'mobilitas transportasi peta navigasi arah jalan' },
      { to: '/Health', label: 'Kesehatan', desc: 'Janji temu, obat, catatan tensi, dan rumah sakit', keys: 'dokter rumah sakit obat tensi golongan darah' },
      { to: '/Calendar', label: 'Agenda', desc: 'Kalender kegiatan dan pengingat', keys: 'acara event jadwal kalender libur' },
      { to: '/recycling', label: 'Sampah', desc: 'Panduan pilah, catatan timbangan, jadwal angkut', keys: 'daur ulang organik plastik b3 bank sampah' },
    ],
  },
  {
    id: 'keamanan', title: 'Keamanan',
    items: [
      { to: '/Emergency', label: 'Darurat', desc: 'Nomor penting, bagikan lokasi, kontak keluarga', keys: 'sos 112 ambulans tolong kontak' },
      { to: '/traffic', label: 'CCTV lalu lintas', desc: 'Siaran langsung kamera ATCS', keys: 'kamera macet simpang lima alun-alun' },
      { to: '/police-call-center', label: 'Kepolisian', desc: 'Kantor terdekat dan surat kehilangan', keys: 'polisi polsek polres kehilangan 110' },
      { to: '/fireman-call-center', label: 'Pemadam kebakaran', desc: 'Langkah saat kebakaran dan cek rumah', keys: 'api damkar kebakaran 113 apar gas' },
      { to: '/regional-disaster', label: 'Kebencanaan', desc: 'Gempa BMKG, hujan lebat, dan tas siaga', keys: 'gempa banjir longsor bpbd bmkg tsunami' },
      { to: '/child-protection', label: 'Perlindungan anak', desc: 'SAPA 129 dan kartu identitas anak', keys: 'kekerasan anak hilang sapa 129 kartu' },
    ],
  },
  {
    id: 'belajar', title: 'Belajar',
    items: [
      { to: '/education-center', label: 'Akademi digital', desc: 'Kelas singkat dengan kuis', keys: 'kursus belajar kelas kuis umkm' },
      { to: '/digital-footprints', label: 'Keamanan digital', desc: 'Cek kata sandi bocor dan tautan mencurigakan', keys: 'password phishing penipuan siber cyber hacker' },
      { to: '/green', label: 'Jejak karbon', desc: 'Hitung emisi rumah dan kebiasaan harian', keys: 'lingkungan emisi listrik bensin hijau eco' },
      { to: '/smart-child', label: 'Tumbuh kembang anak', desc: 'Grafik pertumbuhan dan imunisasi', keys: 'bayi balita posyandu stunting imunisasi vaksin parenting' },
    ],
  },
]

export const EXTRA = [
  { to: '/laporan', label: 'Laporan', desc: 'Catat masalah dan sampaikan ke petugas', keys: 'pengaduan lapor jalan rusak lampu mati' },
  { to: '/virtual-assistant', label: 'Asisten', desc: 'Tanya soal layanan dan kondisi kota', keys: 'chat ai tanya bot tasik' },
  { to: '/data', label: 'Data saya', desc: 'Profil, cadangan, dan hapus data', keys: 'akun profil backup ekspor impor reset pengaturan' },
]

export const ALL_SERVICES = [...GROUPS.flatMap((g) => g.items), ...EXTRA]

export function searchServices(q) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return ALL_SERVICES
  return ALL_SERVICES
    .map((s) => {
      const label = s.label.toLowerCase()
      const text = `${label} ${s.desc} ${s.keys}`.toLowerCase()
      return { s, score: words.reduce((n, w) => n + (label.includes(w) ? 3 : text.includes(w) ? 1 : -2), 0) }
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.s)
}
