import { getJson } from './remote'
import { B, L, getLang, live, locale } from './lang'

export const CITY = [-7.3274, 108.2207]
const VIEWBOX = '107.95,-7.10,108.50,-7.65'

export function distanceKm([a, b], [c, d]) {
  const r = Math.PI / 180
  const h = Math.sin(((c - a) * r) / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(((d - b) * r) / 2) ** 2
  return 12742 * Math.asin(Math.sqrt(h))
}

export const kmText = (km) => (km < 1 ? `${Math.round(km * 1000)} m` : `${km.toLocaleString(locale(), { maximumFractionDigits: km < 20 ? 1 : 0 })} km`)

export function locate() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error(L('Browser ini tidak mendukung lokasi.', 'This browser does not support location.')))
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ point: [p.coords.latitude, p.coords.longitude], accuracy: Math.round(p.coords.accuracy) }),
      (e) => reject(new Error(e.code === 1
        ? L('Izin lokasi ditolak. Aktifkan izin lokasi untuk situs ini di pengaturan browser.', 'Location access was denied. Allow it for this site in your browser settings.')
        : L('Lokasi belum terbaca. Aktifkan GPS lalu coba lagi.', 'Your location could not be read. Turn on GPS and try again.'))),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    )
  })
}

export async function geocode(query) {
  const list = await getJson(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&countrycodes=id&accept-language=${getLang()}&viewbox=${VIEWBOX}&bounded=1&q=${encodeURIComponent(query)}`)
  return list.map((r) => ({ name: r.display_name.split(', ').slice(0, 4).join(', '), point: [Number(r.lat), Number(r.lon)] }))
}

export async function reverse([lat, lng]) {
  const r = await getJson(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&accept-language=${getLang()}&zoom=18&lat=${lat}&lon=${lng}`)
  return r.display_name ? r.display_name.split(', ').slice(0, 4).join(', ') : `${lat.toFixed(5)}, ${lng.toFixed(5)}`
}

const TURN = live({
  left: B('Belok kiri', 'Turn left'), right: B('Belok kanan', 'Turn right'), 'slight left': B('Serong kiri', 'Bear left'), 'slight right': B('Serong kanan', 'Bear right'),
  'sharp left': B('Belok tajam ke kiri', 'Sharp left'), 'sharp right': B('Belok tajam ke kanan', 'Sharp right'), straight: B('Lurus', 'Straight on'), uturn: B('Putar balik', 'Make a U-turn'),
})

function stepText({ maneuver: m, name }) {
  const road = name ? L(` ke ${name}`, ` onto ${name}`) : ''
  if (m.type === 'depart') return name ? L(`Mulai dari ${name}`, `Start from ${name}`) : L('Mulai perjalanan', 'Start the trip')
  if (m.type === 'arrive') return L('Sampai di tujuan', 'Arrive at your destination')
  if (m.type.includes('roundabout') || m.type === 'rotary') return L(`Masuk bundaran, ambil jalan keluar ke-${m.exit ?? 1}${road}`, `Enter the roundabout and take exit ${m.exit ?? 1}${road}`)
  return (TURN[m.modifier] ?? L('Lanjut', 'Continue')) + road
}

export async function route(mode, from, to) {
  const j = await getJson(`https://routing.openstreetmap.de/routed-${mode}/route/v1/driving/${from[1]},${from[0]};${to[1]},${to[0]}?overview=full&geometries=geojson&steps=true`)
  const r = j.routes?.[0]
  if (!r) throw new Error(L('Rute tidak ditemukan.', 'No route found.'))
  return {
    km: r.distance / 1000,
    minutes: Math.max(1, Math.round(r.duration / 60)),
    line: r.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
    steps: r.legs[0].steps.map((s) => ({ text: stepText(s), km: s.distance / 1000 })),
  }
}

export const mapsLink = ([lat, lng]) => `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`
export const directionsLink = ([lat, lng]) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
