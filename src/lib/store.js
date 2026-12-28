import { useCallback, useSyncExternalStore } from 'react'
import { L } from './lang'

// Semua data aplikasi disimpan di localStorage dengan awalan ini.
const PREFIX = 'tsc:'
const cache = new Map()
const listeners = new Map()

const notify = (key) => listeners.get(key)?.forEach((fn) => fn())

export function read(key, fallback) {
  if (!cache.has(key)) {
    let value
    try {
      const raw = localStorage.getItem(PREFIX + key)
      value = raw === null ? undefined : JSON.parse(raw)
    } catch {
      value = undefined
    }
    cache.set(key, value)
  }
  const value = cache.get(key)
  return value === undefined ? fallback : value
}

export function write(key, value) {
  try {
    if (value === undefined) localStorage.removeItem(PREFIX + key)
    else localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // Data dari internet tetap boleh tampil walau tidak muat disimpan.
    if (!key.startsWith('cache:')) {
      window.dispatchEvent(new CustomEvent('tsc:toast', { detail: { tone: 'danger', text: L('Tidak tersimpan. Penyimpanan browser penuh atau diblokir.', 'Not saved. Browser storage is full or blocked.') } }))
      return false
    }
  }
  cache.set(key, value)
  notify(key)
  return true
}

function subscribe(key, fn) {
  if (!listeners.has(key)) listeners.set(key, new Set())
  listeners.get(key).add(fn)
  return () => listeners.get(key).delete(fn)
}

// `initial` harus referensi yang stabil (konstanta di luar komponen).
export function useStore(key, initial) {
  const value = useSyncExternalStore(
    useCallback((fn) => subscribe(key, fn), [key]),
    () => read(key, initial),
  )
  const set = useCallback((next) => {
    const current = read(key, initial)
    return write(key, typeof next === 'function' ? next(current) : next)
  }, [key, initial])
  return [value, set]
}

window.addEventListener('storage', (e) => {
  if (e.key === null) {
    cache.clear()
    listeners.forEach((set) => set.forEach((fn) => fn()))
  } else if (e.key.startsWith(PREFIX)) {
    const key = e.key.slice(PREFIX.length)
    cache.delete(key)
    notify(key)
  }
})

const userKeys = () => Object.keys(localStorage).filter((k) => k.startsWith(PREFIX) && !k.startsWith(PREFIX + 'cache:'))

export function exportAll() {
  const data = {}
  userKeys().forEach((k) => { data[k.slice(PREFIX.length)] = JSON.parse(localStorage.getItem(k)) })
  return { app: 'tasikmalaya-smart-city', version: 1, exportedAt: new Date().toISOString(), data }
}

export function importAll(backup) {
  if (backup?.app !== 'tasikmalaya-smart-city' || typeof backup.data !== 'object' || backup.data === null) {
    throw new Error(L('Berkas ini bukan cadangan dari Tasikmalaya Smart City.', 'This file is not a Tasikmalaya Smart City backup.'))
  }
  const entries = Object.entries(backup.data)
  if (!entries.every(([k, v]) => write(k, v))) throw new Error(L('Sebagian data tidak muat di penyimpanan browser.', 'Some data did not fit in browser storage.'))
  return entries.length
}

export function clearAll() {
  Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => localStorage.removeItem(k))
  cache.clear()
  listeners.forEach((set) => set.forEach((fn) => fn()))
}

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
