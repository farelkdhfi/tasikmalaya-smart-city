import { CONTACTS } from '../data/contacts'
import { DISTRICTS, HOSPITALS, POLICE } from '../data/places'
import { ITEMS, WASTE } from '../data/waste'
import { searchServices } from '../data/services'
import { eventStart } from './events'
import { dateTime, day, fullDate, num, relative, time } from './format'
import { loadQuakes } from './quakes'
import { NONE, STATUS } from './reports'
import { read } from './store'
import { aqiLevel, currentDistrict, loadAir, loadWeather, nextHours, sky } from './weather'

const link = (label, to) => ({ label, to })
const call = (id) => ({ label: `Telepon ${CONTACTS[id].tel}`, href: `tel:${CONTACTS[id].tel}` })
const has = (t, re) => re.test(t)
const findDistrict = (t) => DISTRICTS.find((d) => t.includes(d.name.toLowerCase()))?.name ?? currentDistrict()

async function weather(t) {
  const d = findDistrict(t)
  const { data } = await loadWeather(d)
  if (has(t, /besok|minggu|seminggu|7 hari|lusa/)) {
    const days = has(t, /minggu|7 hari/) ? data.days : has(t, /lusa/) ? [data.days[2]] : [data.days[1]]
    return { text: `Prakiraan di ${d}:\n\n${days.map((x) => `- **${day(x.t)}**: ${sky(x.code).toLowerCase()}, ${Math.round(x.min)} sampai ${Math.round(x.max)}°C, peluang hujan ${x.chance}%`).join('\n')}`, links: [link('Lihat prakiraan lengkap', '/Information')] }
  }
  const top = nextHours(data.hours, 12).reduce((a, b) => (b.chance > a.chance ? b : a))
  return {
    text: `Di ${d} sekarang ${Math.round(data.now.temp)}°C, ${sky(data.now.code).toLowerCase()}, terasa seperti ${Math.round(data.now.feels)}°C. Peluang hujan tertinggi dalam 12 jam ke depan ${top.chance}%, sekitar pukul ${time(top.t)}.`,
    links: [link('Lihat prakiraan 7 hari', '/Information')],
  }
}

async function air(t) {
  const d = findDistrict(t)
  const { data } = await loadAir(d)
  const l = aqiLevel(data.now.aqi)
  return { text: `Kualitas udara di ${d} **${l.label.toLowerCase()}**, indeks AQI ${data.now.aqi} dengan PM2,5 ${num(data.now.pm25, 1)} µg/m³. ${l.advice}`, links: [link('Lihat rincian udara', '/Information')] }
}

async function quake() {
  const { data } = await loadQuakes()
  const latest = data[0]
  const near = data.reduce((a, b) => (b.km < a.km ? b : a))
  const say = (q) => `M${q.mag.toLocaleString('id-ID')}, ${q.area}, ${q.km} km dari Tasikmalaya, ${relative(q.t)}`
  return { text: `Data BMKG:\n\n- **Terbaru**: ${say(latest)}. ${latest.tsunami}\n${near === latest ? '' : `- **Paling dekat**: ${say(near)}.`}`, links: [link('Lihat semua gempa', '/regional-disaster')] }
}

function reports() {
  const list = read('reports', NONE)
  if (!list.length) return { text: 'Kamu belum punya laporan di browser ini.', links: [link('Buat laporan', '/laporan?baru=1')] }
  return { text: `Kamu punya ${list.length} laporan:\n\n${list.slice(0, 5).map((r) => `- **${r.title}**: ${STATUS[r.status].label.toLowerCase()}`).join('\n')}`, links: [link('Buka laporan', '/laporan')] }
}

function agenda() {
  const list = read('events', NONE).filter((e) => eventStart(e) >= Date.now()).sort((a, b) => eventStart(a) - eventStart(b)).slice(0, 5)
  if (!list.length) return { text: 'Belum ada kegiatan yang akan datang di agendamu.', links: [link('Tambah kegiatan', '/Calendar')] }
  return { text: `Agenda berikutnya:\n\n${list.map((e) => `- **${e.title}**: ${fullDate(eventStart(e))} pukul ${e.time.replace(':', '.')}`).join('\n')}`, links: [link('Buka agenda', '/Calendar')] }
}

const guessCategory = (t) => (has(t, /sampah/) ? 'sampah' : has(t, /banjir|longsor|tumbang/) ? 'bencana' : has(t, /maling|curi|tawuran|begal/) ? 'keamanan' : has(t, /kecelakaan|macet/) ? 'lalin' : 'jalan')

// Urutan penting: keadaan darurat selalu diperiksa lebih dulu.
const RULES = [
  [/\b(bunuh diri|mengakhiri hidup|ingin mati|mau mati|menyakiti diri)\b/, () => ({ text: 'Terima kasih sudah cerita. Kamu tidak harus menghadapinya sendirian. Apakah kamu sedang dalam bahaya sekarang? Kalau iya, telepon 112 atau 119, atau minta orang terdekat menemanimu saat ini juga.', links: [call('gece'), call('medis')] })],
  [/(ada|terjadi|sedang|rumah|toko).*(kebakaran|terbakar)|kebakaran di|tolong.*api/, () => ({ text: '**Telepon 112 atau 113 sekarang.** Keluarkan semua orang, sebutkan alamat dan patokan ke petugas, dan jangan kembali untuk mengambil barang.', links: [call('gece'), call('damkar'), link('Langkah saat kebakaran', '/fireman-call-center')] })],
  [/pingsan|sesak napas|serangan jantung|stroke|kejang|kecelakaan parah|berdarah|perdarahan|tidak sadar|keracunan/, () => ({ text: '**Telepon 119 atau 112 sekarang.** Sebutkan lokasi lebih dulu, lalu kondisi korban. Jangan tutup telepon sebelum diminta petugas.', links: [call('medis'), call('gece'), link('Bagikan lokasi', '/Emergency')] })],
  [/kdrt|kekerasan|pelecehan|dilecehkan|dipukul|diperkosa/, () => ({ text: 'Kalau sedang dalam bahaya, telepon 112. Untuk mengadu atau minta pendampingan, hubungi SAPA 129. Kamu boleh melapor walau bukan korban.', links: [call('sapa'), call('gece'), { label: 'WhatsApp SAPA 129', href: `https://wa.me/${CONTACTS.sapa.wa}` }] })],
  [/\b(nomor|telepon|telpon|kontak|hubungi)\b.*(darurat|polisi|ambulan|damkar|pemadam|penting)|^(darurat|sos|112)$|panggilan darurat/, () => ({ text: Object.values(CONTACTS).map((c) => `- **${c.tel}** ${c.name}`).join('\n'), links: [call('gece'), link('Buka halaman Darurat', '/Emergency')] })],
  [/laporan (saya|ku|gua|gue)|laporanku|status laporan/, reports],
  [/\b(lapor|melapor|laporkan|pengaduan|mengadu|aduan)\b|rusak|berlubang|lampu (jalan )?mati/, (t, raw) => ({ text: 'Catat dulu masalahnya lengkap dengan foto dan titik peta. Setelah disimpan, kamu bisa mengirimnya lewat WhatsApp ke RT, kelurahan, atau dinas terkait.', links: [link('Buat laporan', `/laporan?baru=1&jenis=${guessCategory(t)}${raw.length > 14 ? `&judul=${encodeURIComponent(raw.slice(0, 90))}` : ''}`)] })],
  [/gempa|bmkg|tsunami/, quake],
  [/udara|polusi|aqi|pm ?2/, air],
  [/cuaca|hujan|suhu|panas|mendung|cerah|gerimis/, weather],
  [/agenda|acara|kegiatan|jadwal (saya|ku)/, agenda],
  [/\bktp\b|kartu keluarga|\bkk\b|akta|disdukcapil|kependudukan/, (t) => ({ text: has(t, /hilang/) ? 'Kalau KTP hilang, minta surat keterangan kehilangan di kantor polisi, lalu bawa bersama fotokopi Kartu Keluarga ke Disdukcapil. Penggantiannya gratis.' : 'KTP elektronik diurus saat berusia 17 tahun atau sudah menikah, dengan membawa fotokopi Kartu Keluarga. Semua dokumen kependudukan gratis. Tanyakan syarat terbaru dan jam layanan ke Disdukcapil Kota Tasikmalaya sebelum berangkat.', links: has(t, /hilang/) ? [link('Isi catatan kehilangan', '/police-call-center')] : [link('Pelajari dokumen kependudukan', '/education-center?kelas=layanan')] })],
  [/rumah sakit|\brs\b|\bigd\b|rsud/, () => ({ text: `Rumah sakit yang tercatat:\n\n${HOSPITALS.map((h) => `- **${h.name}**, ${h.address}`).join('\n')}`, links: [link('Urutkan dari yang terdekat', '/Health'), call('medis')] })],
  [/polsek|polres|kantor polisi/, () => ({ text: `Kantor polisi yang tercatat:\n\n${POLICE.map((h) => `- **${h.name}**, ${h.address}`).join('\n')}`, links: [link('Urutkan dari yang terdekat', '/police-call-center')] })],
  [/cctv|kamera|macet/, () => ({ text: 'Kondisi jalan bisa dilihat langsung dari kamera ATCS di Simpang Lima, Masjid Agung, Alun-Alun, Nagarawangi, Rancabango, dan Padayungan.', links: [link('Buka CCTV', '/traffic')] })],
  [/^(jam|jam berapa|tanggal|hari) ?(berapa|ini|sekarang|apa)?/, () => ({ text: `Sekarang ${dateTime(Date.now())} WIB.`, links: [] })],
  [/^(halo|hai|hi|hey|assalamu|selamat|sampurasun)/, () => ({ text: 'Halo. Kamu bisa menanyakan cuaca, gempa, nomor darurat, CCTV, dokumen kependudukan, atau cara membuang sampah.', links: [] })],
]

export async function answerLocal(raw) {
  const t = raw.toLowerCase().trim()
  for (const [re, fn] of RULES) {
    if (re.test(t)) return fn(t, raw)
  }
  const item = has(t, /sampah|buang|daur ulang|pilah/) && ITEMS.find((i) => t.includes(i.name.toLowerCase()))
  if (item) return { text: `**${item.name}** termasuk sampah ${item.type === 'b3' ? 'B3 (berbahaya)' : WASTE[item.type].label.toLowerCase()}. ${WASTE[item.type].how}`, links: [link('Cari sampah lain', '/recycling')] }
  return null
}

export function suggestPages(raw) {
  const pages = searchServices(raw).filter((s) => s.to !== '/virtual-assistant').slice(0, 3)
  return pages.length
    ? { text: 'Aku belum punya jawaban pasti, tetapi halaman ini mungkin membantu.', links: pages.map((p) => link(p.label, p.to)) }
    : { text: 'Aku belum bisa menjawab itu. Coba tanyakan cuaca, gempa, nomor darurat, laporan, CCTV, rumah sakit, atau dokumen kependudukan.', links: [] }
}

export function cityContext() {
  const w = read(`cache:weather:${currentDistrict()}`)?.data
  return [`Waktu sekarang: ${dateTime(Date.now())} WIB.`, w && `Cuaca ${currentDistrict()}: ${Math.round(w.now.temp)}°C, ${sky(w.now.code)}.`].filter(Boolean).join('\n')
}
