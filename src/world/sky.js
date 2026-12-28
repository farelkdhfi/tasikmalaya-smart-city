import { Color } from 'three'

const c = (h) => new Color(h)
// Warna langit dan cahaya: malam, fajar/senja, siang.
const KEYS = {
  night: { zenith: c('#061a33'), fog: c('#1d5078'), sun: c('#4a78ad'), amb: c('#7ba3cf'), wall: c('#2b567f'), roof: c('#2c5880'), ground: c('#112c47'), road: c('#3f6c96'), peak: c('#123355') },
  dusk: { zenith: c('#123258'), fog: c('#cf7f5e'), sun: c('#ffb26b'), amb: c('#5d6f92'), wall: c('#47607f'), roof: c('#6b7f9b'), ground: c('#263c55'), road: c('#51657c'), peak: c('#5a6d88') },
  day: { zenith: c('#1b66a8'), fog: c('#8fc4e4'), sun: c('#fff0d2'), amb: c('#8fb2d2'), wall: c('#5c87ad'), roof: c('#9a5a48'), ground: c('#3f6a62'), road: c('#5d7c94'), peak: c('#4f8a6c') },
}

// elevation: -1 tengah malam, 0 terbit/terbenam, 1 tengah hari.
export function palette(elevation, cloud, out) {
  const day = Math.min(1, Math.max(0, (elevation - 0.05) / 0.4))
  const night = Math.min(1, Math.max(0, (0.02 - elevation) / 0.22))
  for (const k of Object.keys(KEYS.day)) {
    out[k].copy(KEYS.dusk[k]).lerp(KEYS.day[k], day).lerp(KEYS.night[k], night)
  }
  const grey = cloud * 0.55 * (1 - night)
  const l = out.fog.getHSL({}).l
  out.fog.lerp(new Color().setHSL(0.58, 0.18, l * 0.8), grey)
  out.zenith.lerp(out.fog, grey * 0.8)
  out.sun.multiplyScalar(1 - cloud * 0.65)
  return night
}
