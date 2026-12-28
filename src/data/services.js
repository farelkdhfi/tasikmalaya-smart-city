import { B, live } from '../lib/lang'

export const GROUPS = live([
  {
    id: 'kota', title: B('Kota', 'City'),
    items: [
      { to: '/Information', label: B('Cuaca dan udara', 'Weather and air'), desc: B('Kondisi sekarang dan prakiraan 7 hari per kecamatan', 'Current conditions and a 7-day forecast by district'), keys: 'hujan suhu polusi aqi kualitas udara kondisi kota weather rain temperature air pollution' },
      { to: '/Transport', label: B('Cari rute', 'Find a route'), desc: B('Jarak, waktu tempuh, dan petunjuk jalan', 'Distance, travel time and directions'), keys: 'mobilitas transportasi peta navigasi arah jalan route map navigation directions' },
      { to: '/Health', label: B('Kesehatan', 'Health'), desc: B('Janji temu, obat, catatan tensi, dan rumah sakit', 'Appointments, medicine, blood pressure and hospitals'), keys: 'dokter rumah sakit obat tensi golongan darah doctor hospital medicine pill blood' },
      { to: '/Calendar', label: B('Agenda', 'Calendar'), desc: B('Kalender kegiatan dan pengingat', 'Events and reminders'), keys: 'acara event jadwal kalender libur event holiday calendar' },
      { to: '/recycling', label: B('Sampah', 'Waste'), desc: B('Panduan pilah, catatan timbangan, jadwal angkut', 'Sorting guide, weight log and pick-up schedule'), keys: 'daur ulang organik plastik b3 bank sampah recycle trash rubbish garbage' },
    ],
  },
  {
    id: 'keamanan', title: B('Keamanan', 'Safety'),
    items: [
      { to: '/Emergency', label: B('Darurat', 'Emergency'), desc: B('Nomor penting, bagikan lokasi, kontak keluarga', 'Key numbers, share your location, family contacts'), keys: 'sos 112 ambulans tolong kontak emergency help ambulance' },
      { to: '/traffic', label: B('CCTV lalu lintas', 'Traffic CCTV'), desc: B('Siaran langsung kamera ATCS', 'Live ATCS cameras'), keys: 'kamera macet simpang lima alun-alun camera traffic jam' },
      { to: '/police-call-center', label: B('Kepolisian', 'Police'), desc: B('Kantor terdekat dan surat kehilangan', 'Nearest station and lost item notes'), keys: 'polisi polsek polres kehilangan 110 police lost id' },
      { to: '/fireman-call-center', label: B('Pemadam kebakaran', 'Fire service'), desc: B('Langkah saat kebakaran dan cek rumah', 'What to do in a fire and a home check'), keys: 'api damkar kebakaran 113 apar gas fire extinguisher' },
      { to: '/regional-disaster', label: B('Kebencanaan', 'Disasters'), desc: B('Gempa BMKG, hujan lebat, dan tas siaga', 'BMKG earthquakes, heavy rain and a go bag'), keys: 'gempa banjir longsor bpbd bmkg tsunami earthquake flood landslide' },
      { to: '/child-protection', label: B('Perlindungan anak', 'Child protection'), desc: B('SAPA 129 dan kartu identitas anak', 'SAPA 129 and a child ID card'), keys: 'kekerasan anak hilang sapa 129 kartu abuse child lost' },
    ],
  },
  {
    id: 'belajar', title: B('Belajar', 'Learn'),
    items: [
      { to: '/education-center', label: B('Akademi digital', 'Digital academy'), desc: B('Kelas singkat dengan kuis', 'Short classes with quizzes'), keys: 'kursus belajar kelas kuis umkm course class quiz business' },
      { to: '/digital-footprints', label: B('Keamanan digital', 'Digital safety'), desc: B('Cek kata sandi bocor dan tautan mencurigakan', 'Check leaked passwords and suspicious links'), keys: 'password phishing penipuan siber cyber hacker scam password leak' },
      { to: '/green', label: B('Jejak karbon', 'Carbon footprint'), desc: B('Hitung emisi rumah dan kebiasaan harian', 'Household emissions and daily habits'), keys: 'lingkungan emisi listrik bensin hijau eco environment carbon electricity' },
      { to: '/smart-child', label: B('Tumbuh kembang anak', 'Child growth'), desc: B('Grafik pertumbuhan dan imunisasi', 'Growth charts and vaccines'), keys: 'bayi balita posyandu stunting imunisasi vaksin parenting baby vaccine growth' },
    ],
  },
])

export const EXTRA = live([
  { to: '/laporan', label: B('Laporan', 'Reports'), desc: B('Catat masalah dan sampaikan ke petugas', 'Record problems and pass them on to officers'), keys: 'pengaduan lapor jalan rusak lampu mati report broken pothole' },
  { to: '/virtual-assistant', label: B('Asisten', 'Assistant'), desc: B('Tanya soal layanan dan kondisi kota', 'Ask about services and city conditions'), keys: 'chat ai tanya bot tasik ask chatbot' },
  { to: '/data', label: B('Data saya', 'My data'), desc: B('Profil, cadangan, dan hapus data', 'Profile, backup and deleting data'), keys: 'akun profil backup ekspor impor reset pengaturan account settings export import' },
])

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
