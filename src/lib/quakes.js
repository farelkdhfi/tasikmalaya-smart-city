import { CITY, distanceKm } from './geo'
import { getJson, load, useRemote } from './remote'

const BASE = 'https://data.bmkg.go.id/DataMKG/TEWS/'
const TTL = 5 * 60e3

async function fetchQuakes() {
  const files = await Promise.allSettled(['gempadirasakan.json', 'gempaterkini.json'].map((f) => getJson(BASE + f)))
  const ok = files.filter((f) => f.status === 'fulfilled')
  if (!ok.length) throw new Error('BMKG tidak merespons.')
  const seen = new Map()
  ok.flatMap((f) => f.value.Infogempa.gempa).forEach((g) => {
    const pos = g.Coordinates.split(',').map(Number)
    if (seen.has(g.DateTime)) return
    seen.set(g.DateTime, {
      id: g.DateTime, t: new Date(g.DateTime).getTime(), mag: Number(g.Magnitude), depth: g.Kedalaman,
      area: g.Wilayah, point: pos, km: Math.round(distanceKm(CITY, pos)), felt: g.Dirasakan ?? '', tsunami: g.Potensi ?? '',
    })
  })
  return [...seen.values()].sort((a, b) => b.t - a.t)
}

export const loadQuakes = () => load('quakes', fetchQuakes, TTL)
export const useQuakes = () => useRemote('quakes', fetchQuakes, TTL)
