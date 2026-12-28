// 1 satuan dunia = 10 meter. Pusat dunia adalah pusat Kota Tasikmalaya.
export const ORIGIN = [-7.3274, 108.2207]
const K_LAT = 11057.4
const K_LNG = 11132 * Math.cos((ORIGIN[0] * Math.PI) / 180)

export const toWorld = ([lat, lng]) => [(lng - ORIGIN[1]) * K_LNG, -(lat - ORIGIN[0]) * K_LAT]
export const toLatLng = (x, z) => [ORIGIN[0] - z / K_LAT, ORIGIN[1] + x / K_LNG]

export const ZOOM = 14
export const tileOf = ([lat, lng]) => {
  const n = 2 ** ZOOM
  const r = (lat * Math.PI) / 180
  return [Math.floor(((lng + 180) / 360) * n), Math.floor(((1 - Math.asinh(Math.tan(r)) / Math.PI) / 2) * n)]
}

// Titik di dalam petak (0 sampai extent) menjadi koordinat dunia.
export function tileProjector(tx, ty, extent) {
  const n = 2 ** ZOOM
  return (px, py) => {
    const lng = ((tx + px / extent) / n) * 360 - 180
    const lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * (ty + py / extent)) / n))) * 180) / Math.PI
    return toWorld([lat, lng])
  }
}
