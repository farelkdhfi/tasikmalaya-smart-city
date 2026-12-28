import { CONTACTS } from '../data/contacts'
import { DISTRICTS, HOSPITALS, POLICE } from '../data/places'
import { ITEMS, WASTE } from '../data/waste'
import { ALL_SERVICES, searchServices } from '../data/services'
import { PLACES } from '../world/views'
import { eventStart } from './events'
import { clock, dateTime, day, fullDate, num, relative, time } from './format'
import { bmkg, loadQuakes } from './quakes'
import { NONE, STATUS } from './reports'
import { read } from './store'
import { aqiLevel, currentDistrict, loadAir, loadWeather, nextHours, sky } from './weather'
import { L, locale } from './lang'

const pins = (list, tone) => list.map((p) => ({ id: p.name, point: p.point, label: p.name, tone }))
const spots = () => ({ ...PLACES, ...Object.fromEntries(DISTRICTS.map((d) => [d.name.toLowerCase(), d.point])) })
const title = (s) => s.replace(/\b\w/g, (c) => c.toUpperCase())

// Perintah untuk mengendalikan kota 3D dan berpindah halaman.
function command(t) {
  const hour = /\b(?:jadi|jadikan|ubah|mode|suasana|ganti|turn|make|set|change|switch)\b.*\b(malam|siang|pagi|sore|senja|night|noon|daytime|day|morning|dawn|afternoon|evening|sunset|dusk)\b/.exec(t)?.[1]
  if (hour) return { text: L(`Suasana kota diubah jadi ${hour}. Bilang "waktu sekarang" untuk kembali.`, `The city is now set to ${hour}. Say "current time" to go back.`), links: [], sky: { hour: { malam: 21, night: 21, evening: 19, siang: 12, noon: 12, day: 12, daytime: 12, pagi: 6.4, morning: 6.4, dawn: 5.7, sore: 16.5, afternoon: 15.5, senja: 17.7, sunset: 17.7, dusk: 17.7 }[hour] } }
  if (/(waktu|suasana) (sekarang|asli)|kembali ke sekarang|current time|back to now/.test(t)) return { text: L('Suasana kota kembali mengikuti waktu dan cuaca sekarang.', 'The city follows the current time and weather again.'), links: [], sky: null }
  const go = /^(?:tolong |please )?(terbang|pergi|bawa|arahkan|lihat|tunjukkan|tampilkan|buka|ke|fly|go|take|show|open)\b(?: aku| saya| kamera| halaman| ke| menu| me| to| the| page)*\s+(.+?)[?.!]*$/.exec(t)
  if (!go) return null
  const place = Object.entries(spots()).find(([name]) => go[2].includes(name))
  if (place && !/cctv|cuaca|rute|weather|route/.test(go[2])) return { text: L(`Kamera terbang ke ${title(place[0])}.`, `Flying to ${title(place[0])}.`), links: [], fly: { point: place[1], r: 62 }, markers: [{ id: 'tujuan', point: place[1], label: title(place[0]), tone: 'gold' }] }
  if (!/^(buka|tampilkan|lihat|ke|bawa|open|show|go|take)$/.test(go[1])) return null
  const page = ALL_SERVICES.find((s) => go[2].includes(s.label.toLowerCase())) ?? searchServices(go[2])[0]
  return page && page.to !== '/virtual-assistant' ? { text: L(`Membuka ${page.label}.`, `Opening ${page.label}.`), links: [], go: page.to } : null
}

const link = (label, to) => ({ label, to })
const call = (id) => ({ label: L(`Telepon ${CONTACTS[id].tel}`, `Call ${CONTACTS[id].tel}`), href: `tel:${CONTACTS[id].tel}` })
const has = (t, re) => re.test(t)
const findDistrict = (t) => DISTRICTS.find((d) => t.includes(d.name.toLowerCase()))?.name ?? currentDistrict()

async function weather(t) {
  const d = findDistrict(t)
  const { data } = await loadWeather(d)
  if (has(t, /besok|minggu|7 hari|lusa|tomorrow|week|7.day/)) {
    const days = has(t, /minggu|7 hari|week|7.day/) ? data.days : has(t, /lusa|day after/) ? [data.days[2]] : [data.days[1]]
    return { text: L(`Prakiraan di ${d}:`, `Forecast for ${d}:`) + `\n\n${days.map((x) => L(`- **${day(x.t)}**: ${sky(x.code).toLowerCase()}, ${Math.round(x.min)} sampai ${Math.round(x.max)}°C, peluang hujan ${x.chance}%`, `- **${day(x.t)}**: ${sky(x.code).toLowerCase()}, ${Math.round(x.min)} to ${Math.round(x.max)}°C, ${x.chance}% chance of rain`)).join('\n')}`, links: [link(L('Lihat prakiraan lengkap', 'See the full forecast'), '/Information')] }
  }
  const top = nextHours(data.hours, 12).reduce((a, b) => (b.chance > a.chance ? b : a))
  return {
    text: L(`Di ${d} sekarang ${Math.round(data.now.temp)}°C, ${sky(data.now.code).toLowerCase()}, terasa seperti ${Math.round(data.now.feels)}°C. Peluang hujan tertinggi dalam 12 jam ke depan ${top.chance}%, sekitar pukul ${time(top.t)}.`, `In ${d} it is ${Math.round(data.now.temp)}°C, ${sky(data.now.code).toLowerCase()}, and feels like ${Math.round(data.now.feels)}°C. The highest chance of rain in the next 12 hours is ${top.chance}%, around ${time(top.t)}.`),
    links: [link(L('Lihat prakiraan 7 hari', 'See the 7-day forecast'), '/Information')],
    fly: { point: DISTRICTS.find((x) => x.name === d).point, r: 150 },
    markers: [{ id: 'cuaca', point: DISTRICTS.find((x) => x.name === d).point, label: d, sub: `${Math.round(data.now.temp)}°, ${sky(data.now.code).toLowerCase()}` }],
  }
}

async function air(t) {
  const d = findDistrict(t)
  const { data } = await loadAir(d)
  const l = aqiLevel(data.now.aqi)
  return { text: L(`Kualitas udara di ${d} **${l.label.toLowerCase()}**, indeks AQI ${data.now.aqi} dengan PM2,5 ${num(data.now.pm25, 1)} µg/m³. ${l.advice}`, `Air quality in ${d} is **${l.label.toLowerCase()}**, AQI ${data.now.aqi} with PM2.5 at ${num(data.now.pm25, 1)} µg/m³. ${l.advice}`), links: [link(L('Lihat rincian udara', 'See air details'), '/Information')] }
}

async function quake() {
  const { data } = await loadQuakes()
  const latest = data[0]
  const near = data.reduce((a, b) => (b.km < a.km ? b : a))
  const say = (q) => L(`M${q.mag.toLocaleString(locale())}, ${bmkg(q.area)}, ${q.km} km dari Tasikmalaya, ${relative(q.t)}`, `M${q.mag.toLocaleString(locale())}, ${bmkg(q.area)}, ${q.km} km from Tasikmalaya, ${relative(q.t)}`)
  return { text: L('Data BMKG:', 'BMKG data:') + `\n\n- **${L('Terbaru', 'Latest')}**: ${say(latest)}. ${bmkg(latest.tsunami)}\n${near === latest ? '' : L(`- **Paling dekat**: ${say(near)}.`, `- **Nearest**: ${say(near)}.`)}`, links: [link(L('Lihat semua gempa', 'See all earthquakes'), '/regional-disaster')], fly: { point: PLACES['alun-alun'], r: 240 }, pulse: 'danger' }
}

function reports() {
  const list = read('reports', NONE)
  if (!list.length) return { text: L('Kamu belum punya laporan di browser ini.', 'You have no reports in this browser yet.'), links: [link(L('Buat laporan', 'New report'), '/laporan?baru=1')] }
  return { text: L(`Kamu punya ${list.length} laporan:\n\n${list.slice(0, 5).map((r) => `- **${r.title}**: ${STATUS[r.status].label.toLowerCase()}`).join('\n')}`, `You have ${list.length} reports:\n\n${list.slice(0, 5).map((r) => `- **${r.title}**: ${STATUS[r.status].label.toLowerCase()}`).join('\n')}`), links: [link(L('Buka laporan', 'Open reports'), '/laporan')] }
}

function agenda() {
  const list = read('events', NONE).filter((e) => eventStart(e) >= Date.now()).sort((a, b) => eventStart(a) - eventStart(b)).slice(0, 5)
  if (!list.length) return { text: L('Belum ada kegiatan yang akan datang di agendamu.', 'There are no upcoming events in your calendar.'), links: [link(L('Tambah kegiatan', 'Add event'), '/Calendar')] }
  return { text: L('Agenda berikutnya:', 'Coming up:') + `\n\n${list.map((e) => L(`- **${e.title}**: ${fullDate(eventStart(e))} pukul ${clock(e.time)}`, `- **${e.title}**: ${fullDate(eventStart(e))} at ${clock(e.time)}`)).join('\n')}`, links: [link(L('Buka agenda', 'Open calendar'), '/Calendar')] }
}

const guessCategory = (t) => (has(t, /sampah|rubbish|trash|garbage/) ? 'sampah' : has(t, /banjir|longsor|tumbang|flood|landslide|fallen tree/) ? 'bencana' : has(t, /maling|curi|tawuran|begal|thief|stolen|robber/) ? 'keamanan' : has(t, /kecelakaan|macet|accident|traffic jam/) ? 'lalin' : 'jalan')

// Urutan penting: keadaan darurat selalu diperiksa lebih dulu.
const RULES = [
  [/\b(bunuh diri|mengakhiri hidup|ingin mati|mau mati|menyakiti diri|kill myself|end my life|want to die|suicid\w*|hurt myself|self.harm)\b/, () => ({ text: L('Terima kasih sudah cerita. Kamu tidak harus menghadapinya sendirian. Apakah kamu sedang dalam bahaya sekarang? Kalau iya, telepon 112 atau 119, atau minta orang terdekat menemanimu saat ini juga.', 'Thank you for telling me. You do not have to face this alone. Are you in danger right now? If so, call 112 or 119, or ask someone close to be with you right away.'), links: [call('gece'), call('medis')] })],
  [/(ada|terjadi|sedang|rumah|toko).*(kebakaran|terbakar)|kebakaran di|tolong.*api|on fire|(there'?s|there is) (a )?fire|fire (at|in) (my|the|our|a) /, () => ({ text: L('**Telepon 112 atau 113 sekarang.** Keluarkan semua orang, sebutkan alamat dan patokan ke petugas, dan jangan kembali untuk mengambil barang.', '**Call 112 or 113 now.** Get everyone out, give the address and a landmark, and do not go back for belongings.'), links: [call('gece'), call('damkar'), link(L('Langkah saat kebakaran', 'What to do in a fire'), '/fireman-call-center')] })],
  [/pingsan|sesak napas|serangan jantung|stroke|kejang|kecelakaan parah|berdarah|perdarahan|tidak sadar|keracunan|unconscious|faint(ed|ing)|heart attack|can'?t breathe|short of breath|seizure|bleeding|poison(ed|ing)/, () => ({ text: L('**Telepon 119 atau 112 sekarang.** Sebutkan lokasi lebih dulu, lalu kondisi korban. Jangan tutup telepon sebelum diminta petugas.', '**Call 119 or 112 now.** Give the location first, then the person\'s condition. Do not hang up until the operator tells you to.'), links: [call('medis'), call('gece'), link(L('Bagikan lokasi', 'Share location'), '/Emergency')] })],
  [/kdrt|kekerasan|pelecehan|dilecehkan|dipukul|diperkosa|abuse[ds]?\b|domestic violence|harass|raped?\b/, () => ({ text: L('Kalau sedang dalam bahaya, telepon 112. Untuk mengadu atau minta pendampingan, hubungi SAPA 129. Kamu boleh melapor walau bukan korban.', 'If you are in danger, call 112. To report abuse or get support, contact SAPA 129. You can report even if you are not the victim.'), links: [call('sapa'), call('gece'), { label: 'WhatsApp SAPA 129', href: `https://wa.me/${CONTACTS.sapa.wa}` }] })],
  [/\b(nomor|telepon|telpon|kontak|hubungi)\b.*(darurat|polisi|ambulan|damkar|pemadam|penting)|^(darurat|sos|112|emergency)$|panggilan darurat|emergency (number|contact|call)|(number|call|phone|contact).*(police|ambulance|fire (service|brigade|department))|(police|ambulance|fire (service|brigade|department)).*(number|phone|contact)/, () => ({ text: Object.values(CONTACTS).map((c) => `- **${c.tel}** ${c.name}`).join('\n'), links: [call('gece'), link(L('Buka halaman Darurat', 'Open the Emergency page'), '/Emergency')] })],
  [/laporan (saya|ku|gua|gue)|laporanku|status laporan|my reports?\b|report status/, reports],
  [/\b(lapor|melapor|laporkan|pengaduan|mengadu|aduan)\b|rusak|berlubang|lampu (jalan )?mati|\breport\b|broken|pothole|street ?light/, (t, raw) => ({ text: L('Catat dulu masalahnya lengkap dengan foto dan titik peta. Setelah disimpan, kamu bisa mengirimnya lewat WhatsApp ke RT, kelurahan, atau dinas terkait.', 'Record the problem with a photo and a map pin first. Once saved, you can send it by WhatsApp to your neighbourhood head, the village office or the relevant agency.'), links: [link(L('Buat laporan', 'New report'), `/laporan?baru=1&jenis=${guessCategory(t)}${raw.length > 14 ? `&judul=${encodeURIComponent(raw.slice(0, 90))}` : ''}`)] })],
  [/gempa|bmkg|tsunami|quake/, quake],
  [/udara|polusi|aqi|pm ?2|air quality|pollution/, air],
  [/cuaca|hujan|suhu|panas|mendung|cerah|gerimis|weather|\brain|temperature|forecast|sunny|cloudy/, weather],
  [/agenda|acara|kegiatan|jadwal (saya|ku)|my (events?|calendar|schedule)|upcoming events/, agenda],
  [/\bktp\b|kartu keluarga|\bkk\b|akta|disdukcapil|kependudukan|\bid card|family card|birth certificate|civil document/, (t) => ({ text: has(t, /hilang|lost/) ? L('Kalau KTP hilang, minta surat keterangan kehilangan di kantor polisi, lalu bawa bersama fotokopi Kartu Keluarga ke Disdukcapil. Penggantiannya gratis.', 'If your ID card is lost, get a loss statement at a police station, then take it with a copy of your family card to the civil registry (Disdukcapil). The replacement is free.') : L('KTP elektronik diurus saat berusia 17 tahun atau sudah menikah, dengan membawa fotokopi Kartu Keluarga. Semua dokumen kependudukan gratis. Tanyakan syarat terbaru dan jam layanan ke Disdukcapil Kota Tasikmalaya sebelum berangkat.', 'An electronic ID card (KTP) is issued at age 17 or on marriage, with a copy of your family card. All civil registry documents are free. Ask Disdukcapil Tasikmalaya for the latest requirements and opening hours before you go.'), links: has(t, /hilang|lost/) ? [link(L('Isi catatan kehilangan', 'Fill in a lost item note'), '/police-call-center')] : [link(L('Pelajari dokumen kependudukan', 'Learn about civil documents'), '/education-center?kelas=layanan')] })],
  [/rumah sakit|\brs\b|\bigd\b|rsud|hospital|emergency room/, () => ({ text: L(`Rumah sakit yang tercatat:\n\n${HOSPITALS.map((h) => `- **${h.name}**, ${h.address}`).join('\n')}`, `Listed hospitals:\n\n${HOSPITALS.map((h) => `- **${h.name}**, ${h.address}`).join('\n')}`), links: [link(L('Urutkan dari yang terdekat', 'Sort by nearest'), '/Health'), call('medis')], fly: { point: [-7.329, 108.222], r: 170 }, markers: pins(HOSPITALS, 'danger') })],
  [/polsek|polres|kantor polisi|police station/, () => ({ text: L(`Kantor polisi yang tercatat:\n\n${POLICE.map((h) => `- **${h.name}**, ${h.address}`).join('\n')}`, `Listed police stations:\n\n${POLICE.map((h) => `- **${h.name}**, ${h.address}`).join('\n')}`), links: [link(L('Urutkan dari yang terdekat', 'Sort by nearest'), '/police-call-center')], fly: { point: [-7.33, 108.213], r: 330 }, markers: pins(POLICE) })],
  [/cctv|kamera|macet|camera|traffic/, () => ({ text: L('Kondisi jalan bisa dilihat langsung dari kamera ATCS di Simpang Lima, Masjid Agung, Alun-Alun, Nagarawangi, Rancabango, dan Padayungan.', 'You can watch the roads live on the ATCS cameras at Simpang Lima, Masjid Agung, Alun-Alun, Nagarawangi, Rancabango and Padayungan.'), links: [link(L('Buka CCTV', 'Open CCTV'), '/traffic')] })],
  [/^(jam|jam berapa|tanggal|hari) ?(berapa|ini|sekarang|apa)?|what (time|day|date)/, () => ({ text: L(`Sekarang ${dateTime(Date.now())} WIB.`, `It is ${dateTime(Date.now())} in Tasikmalaya.`), links: [] })],
  [/^(halo|hai|hi|hey|assalamu|selamat|sampurasun|hello|good (morning|afternoon|evening))/, () => ({ text: L('Halo. Kamu bisa menanyakan cuaca, gempa, nomor darurat, CCTV, dokumen kependudukan, atau cara membuang sampah.', 'Hello. You can ask about the weather, earthquakes, emergency numbers, CCTV, civil documents or how to throw things away.'), links: [] })],
]

const URGENT = 4

export async function answerLocal(raw) {
  const t = raw.toLowerCase().trim()
  for (const [re, fn] of RULES.slice(0, URGENT)) if (re.test(t)) return { ...fn(t, raw), mood: 'alert' }
  const cmd = command(t)
  if (cmd) return cmd
  for (const [re, fn] of RULES.slice(URGENT)) {
    if (re.test(t)) return fn(t, raw)
  }
  const item = has(t, /sampah|buang|daur ulang|pilah|waste|trash|rubbish|throw|dispose|recycl/) && ITEMS.find((i) => i.keys.some((k) => t.includes(k) || t.includes(k.replace(/y$/, 'ies'))))
  const kind = item && (item.type === 'b3' ? L('B3 (berbahaya)', 'hazardous') : WASTE[item.type].label.toLowerCase())
  if (item) return { text: L(`**${item.name}** termasuk sampah ${kind}. ${WASTE[item.type].how}`, `**${item.name}** is ${kind} waste. ${WASTE[item.type].how}`), links: [link(L('Cari sampah lain', 'Look up other waste'), '/recycling')] }
  return null
}

export function suggestPages(raw) {
  const pages = searchServices(raw).filter((s) => s.to !== '/virtual-assistant').slice(0, 3)
  return pages.length
    ? { text: L('Aku belum punya jawaban pasti, tetapi halaman ini mungkin membantu.', 'I do not have a definite answer, but these pages may help.'), links: pages.map((p) => link(p.label, p.to)) }
    : { text: L('Aku belum bisa menjawab itu. Coba tanyakan cuaca, gempa, nomor darurat, laporan, CCTV, rumah sakit, atau dokumen kependudukan.', 'I cannot answer that yet. Try asking about the weather, earthquakes, emergency numbers, reports, CCTV, hospitals or civil documents.'), links: [] }
}

export function cityContext() {
  const w = read(`cache:weather:${currentDistrict()}`)?.data
  return [L(`Waktu sekarang: ${dateTime(Date.now())} WIB.`, `Current time: ${dateTime(Date.now())} in Tasikmalaya.`), w && L(`Cuaca ${currentDistrict()}: ${Math.round(w.now.temp)}°C, ${sky(w.now.code)}.`, `Weather in ${currentDistrict()}: ${Math.round(w.now.temp)}°C, ${sky(w.now.code)}.`)].filter(Boolean).join('\n')
}
