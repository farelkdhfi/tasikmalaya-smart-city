import { useCallback, useEffect, useState } from 'react'
import { read, useStore, write } from './store'

const inflight = new Map()

export async function getJson(url, timeout = 20000) {
  const res = await fetch(url, { signal: AbortSignal.timeout(timeout) })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.json()
}

export async function load(key, fetcher, ttl, force = false) {
  const saved = read('cache:' + key)
  if (!force && saved && Date.now() - saved.at < ttl) return saved
  if (!inflight.has(key)) {
    inflight.set(key, fetcher().then((data) => {
      const entry = { at: Date.now(), data }
      write('cache:' + key, entry)
      return entry
    }).finally(() => inflight.delete(key)))
  }
  return inflight.get(key)
}

// Data internet dengan cache: data terakhir tetap tampil saat offline.
export function useRemote(key, fetcher, ttl = 15 * 60e3) {
  const [entry] = useStore('cache:' + key, null)
  const [failedKey, setFailedKey] = useState(null)
  const [busy, setBusy] = useState(false)

  const run = useCallback((force) => load(key, fetcher, ttl, force)
    .then(() => setFailedKey(null), () => setFailedKey(key)), [key, fetcher, ttl])

  useEffect(() => {
    run(false)
    const id = setInterval(() => run(false), ttl)
    return () => clearInterval(id)
  }, [run, ttl])

  const refresh = useCallback(async () => {
    setBusy(true)
    await run(true)
    setBusy(false)
  }, [run])

  return { data: entry?.data ?? null, at: entry?.at ?? null, failed: failedKey === key, busy, refresh }
}
