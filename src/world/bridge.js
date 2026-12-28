// Penghubung antara halaman dan dunia 3D. Halaman boleh mengirim perintah sebelum dunia selesai dimuat.
let world = null
const now = { view: '/', scene: {}, env: null, forecast: null }
const visible = new Set()
const listeners = new Set()

export function attach(w) {
  world = w
  if (!w) return
  if (now.env) w.setEnv(now.env)
  w.setView(now.view, true)
  w.setScene(now.scene)
  w.setForecast(now.forecast)
  w.setActive(visible.size > 0)
}

export function setView(view) { now.view = view; world?.setView(view) }
export function setScene(scene) { now.scene = scene; world?.setScene(scene) }
export function setEnv(env) { now.env = env; world?.setEnv(env) }
export function setForecast(hour) { now.forecast = hour; world?.setForecast(hour) }
export function flyTo(point, r, shift) { now.view = { point, r, shift }; world?.setView(now.view) }
export function pulse(point, tone) { world?.pulse(point, tone) }
export function zoom(f) { world?.zoom(f) }
export function setVisible(id, on) {
  if (on) visible.add(id); else visible.delete(id)
  world?.setActive(visible.size > 0)
}

// Status pemuatan kota untuk layar pembuka.
let progress = 0
export function setProgress(p) { progress = p; listeners.forEach((fn) => fn()) }
export const getProgress = () => progress
export const onProgress = (fn) => { listeners.add(fn); return () => listeners.delete(fn) }
