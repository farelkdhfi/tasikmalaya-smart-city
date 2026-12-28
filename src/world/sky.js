import { Color } from 'three'

const c = (h) => new Color(h)
// Kota selalu berlatar hitam. Yang berubah hanya cahaya: malam lampu menyala, siang disinari matahari.
const KEYS = {
  night: { zenith: c('#000000'), fog: c('#000000'), sun: c('#3a3631'), amb: c('#4f4b46'), wall: c('#1f1e1d'), roof: c('#1a1918'), ground: c('#000000'), road: c('#171512'), peak: c('#1d1b19') },
  dusk: { zenith: c('#000000'), fog: c('#1c0d05'), sun: c('#ff9a4a'), amb: c('#4a433d'), wall: c('#3f3a36'), roof: c('#403933'), ground: c('#030201'), road: c('#2b2622'), peak: c('#33251c') },
  day: { zenith: c('#000000'), fog: c('#121211'), sun: c('#fff1d8'), amb: c('#5f5c58'), wall: c('#5b5855'), roof: c('#55514d'), ground: c('#060606'), road: c('#3f3c39'), peak: c('#3a3835') },
}

// elevation: -1 tengah malam, 0 terbit/terbenam, 1 tengah hari.
export function palette(elevation, cloud, out) {
  const day = Math.min(1, Math.max(0, (elevation - 0.05) / 0.4))
  const night = Math.min(1, Math.max(0, (0.02 - elevation) / 0.22))
  for (const k of Object.keys(KEYS.day)) {
    out[k].copy(KEYS.dusk[k]).lerp(KEYS.day[k], day).lerp(KEYS.night[k], night)
  }
  out.sun.multiplyScalar(1 - cloud * 0.5)
  // Lampu kota tetap menyala redup di siang hari.
  return Math.max(night, 0.6)
}
