import { useSyncExternalStore } from 'react'

// Dua bahasa ditulis berdampingan di tempat teksnya dipakai: L('Simpan', 'Save').
const KEY = 'tsc:lang'
const listeners = new Set()
let lang = 'id'
try { if (JSON.parse(localStorage.getItem(KEY)) === 'en') lang = 'en' } catch { /* pakai bahasa Indonesia */ }
document.documentElement.lang = lang

export const getLang = () => lang
export const locale = () => (lang === 'en' ? 'en-GB' : 'id-ID')
export const L = (id, en) => (lang === 'en' ? en : id)

export function setLang(next) {
  lang = next
  document.documentElement.lang = next
  try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* pilihan hanya berlaku sampai halaman ditutup */ }
  listeners.forEach((fn) => fn())
}

export const useLang = () => useSyncExternalStore((fn) => { listeners.add(fn); return () => listeners.delete(fn) }, getLang)

// Untuk konstanta di luar komponen: live({ label: B('Kota', 'City') }) selalu mengikuti bahasa yang aktif.
const TAG = Symbol('dua bahasa')
export const B = (id, en) => ({ [TAG]: true, id, en })
export function live(value) {
  if (!Array.isArray(value) && Object.getPrototypeOf(value) !== Object.prototype) return value
  for (const key of Object.keys(value)) {
    const item = value[key]
    if (item === null || typeof item !== 'object') continue
    if (item[TAG]) Object.defineProperty(value, key, { enumerable: true, configurable: true, get: () => L(item.id, item.en) })
    else live(item)
  }
  return value
}
