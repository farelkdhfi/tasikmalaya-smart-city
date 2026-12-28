import { CITY, distanceKm } from './geo'
import { getJson, load, useRemote } from './remote'
import { getLang, L } from './lang'

const BASE = 'https://data.bmkg.go.id/DataMKG/TEWS/'
const TTL = 5 * 60e3

async function fetchQuakes() {
  const files = await Promise.allSettled(['gempadirasakan.json', 'gempaterkini.json'].map((f) => getJson(BASE + f)))
  const ok = files.filter((f) => f.status === 'fulfilled')
  if (!ok.length) throw new Error(L('BMKG tidak merespons.', 'BMKG did not respond.'))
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

// Kalimat BMKG selalu berbahasa Indonesia dengan pola tetap, jadi bisa diterjemahkan per bagian.
const BMKG_EN = [
  [/pusat gempa berada di darat/i, 'On land,'], [/pusat gempa berada di laut/i, 'At sea,'], [/pusat gempa di darat/i, 'On land,'], [/pusat gempa di laut/i, 'At sea,'],
  [/tidak berpotensi tsunami/i, 'No tsunami potential'], [/berpotensi tsunami/i, 'Tsunami potential'], [/gempa ini dirasakan untuk diteruskan pada masyarakat/i, 'This earthquake was felt'],
  [/timur ?laut/i, 'north-east of'], [/barat ?laut/i, 'north-west of'], [/barat ?daya/i, 'south-west of'], [/tenggara/i, 'south-east of'],
  [/(km )utara/i, '$1north of'], [/(km )selatan/i, '$1south of'], [/(km )timur/i, '$1east of'], [/(km )barat/i, '$1west of'],
]
export const bmkg = (text) => (getLang() === 'en' ? BMKG_EN.reduce((s, [from, to]) => s.replace(from, to), text) : text)
