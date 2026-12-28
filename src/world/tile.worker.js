import { classifyRings, VectorTile } from '@mapbox/vector-tile'
import { PbfReader } from 'pbf'
import { ShapeUtils, Vector2 } from 'three'
import { tileProjector } from './geo'

const hash = (a, b) => {
  const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453
  return s - Math.floor(s)
}

// Tinggi asli jarang tercatat, jadi diperkirakan dari luas bangunan.
function buildingHeight(area, seed, tagged) {
  if (tagged > 6) return (tagged / 10) * 1.6
  return Math.min(6.5, 0.55 + seed * 0.55 + Math.sqrt(area) * 0.24)
}

function buildings(layer, project, minArea) {
  const pos = []; const info = []; const index = []; const lamps = []
  const { extent } = layer
  for (let i = 0; i < layer.length; i++) {
    const f = layer.feature(i)
    for (const rings of classifyRings(f.loadGeometry())) {
      const raw = rings[0]
      const count = raw.length - 1
      if (count < 3) continue
      let mx = 0; let my = 0
      for (let k = 0; k < count; k++) { mx += raw[k].x; my += raw[k].y }
      mx /= count; my /= count
      if (mx < 0 || my < 0 || mx >= extent || my >= extent) continue
      const ring = []
      for (let k = 0; k < count; k++) ring.push(new Vector2(...project(raw[k].x, raw[k].y)))
      let area = ShapeUtils.area(ring)
      if (area < 0) { ring.reverse(); area = -area }
      if (area < minArea) continue
      const seed = hash(mx, my)
      const h = buildingHeight(area, seed, f.properties.render_height ?? 0)
      let u = 0
      for (let k = 0; k < count; k++) {
        const a = ring[k]; const b = ring[(k + 1) % count]
        const len = a.distanceTo(b)
        const at = pos.length / 3
        pos.push(a.x, 0, a.y, b.x, 0, b.y, b.x, h, b.y, a.x, h, a.y)
        info.push(u, h, seed, u + len, h, seed, u + len, h, seed, u, h, seed)
        index.push(at, at + 2, at + 1, at, at + 3, at + 2)
        u += len
      }
      if (seed > 0.92) lamps.push(ring[0].x, h + 0.35, ring[0].y)
      const at = pos.length / 3
      for (const p of ring) { pos.push(p.x, h, p.y); info.push(-1, h, seed) }
      for (const [a, b, c] of ShapeUtils.triangulateShape(ring, [])) index.push(at + a, at + c, at + b)
    }
  }
  return { pos: new Float32Array(pos), info: new Float32Array(info), index: new Uint32Array(index), lamps: new Float32Array(lamps) }
}

const WIDTH = { motorway: 2.6, trunk: 2.4, primary: 2, secondary: 1.7, tertiary: 1.3 }

function roads(layer, project, withMinor) {
  const pos = []; const uv = []; const index = []; const minor = []; const halo = []; const haloUv = []; const haloIndex = []
  for (let i = 0; i < layer.length; i++) {
    const f = layer.feature(i)
    const kind = f.properties.class
    const w = WIDTH[kind]
    if (!w && !(withMinor && (kind === 'minor' || kind === 'service'))) continue
    for (const line of f.loadGeometry()) {
      const pts = line.map((p) => project(p.x, p.y))
      if (!w) {
        for (let k = 1; k < pts.length; k++) minor.push(pts[k - 1][0], 0.06, pts[k - 1][1], pts[k][0], 0.06, pts[k][1])
        continue
      }
      let u = hash(pts[0][0], pts[0][1]) * 500
      for (let k = 1; k < pts.length; k++) {
        const [ax, az] = pts[k - 1]; const [bx, bz] = pts[k]
        const len = Math.hypot(bx - ax, bz - az)
        if (len < 0.01) continue
        const nx = (-(bz - az) / len) * w; const nz = ((bx - ax) / len) * w
        const at = pos.length / 3
        pos.push(ax + nx, 0.1, az + nz, ax - nx, 0.1, az - nz, bx + nx, 0.1, bz + nz, bx - nx, 0.1, bz - nz)
        uv.push(u, 1, w, u, -1, w, u + len, 1, w, u + len, -1, w)
        index.push(at, at + 2, at + 1, at + 1, at + 2, at + 3)
        const k2 = 4.2; const h0 = halo.length / 3
        halo.push(ax + nx * k2, 0.22, az + nz * k2, ax - nx * k2, 0.22, az - nz * k2, bx + nx * k2, 0.22, bz + nz * k2, bx - nx * k2, 0.22, bz - nz * k2)
        haloUv.push(u, 1, w, u, -1, w, u + len, 1, w, u + len, -1, w)
        haloIndex.push(h0, h0 + 2, h0 + 1, h0 + 1, h0 + 2, h0 + 3)
        u += len
      }
    }
  }
  return { pos: new Float32Array(pos), uv: new Float32Array(uv), index: new Uint32Array(index), minor: new Float32Array(minor), halo: new Float32Array(halo), haloUv: new Float32Array(haloUv), haloIndex: new Uint32Array(haloIndex) }
}

function areas(layers, project, y) {
  const pos = []; const index = []
  for (const [layer, test] of layers) {
    if (!layer) continue
    for (let i = 0; i < layer.length; i++) {
      const f = layer.feature(i)
      if (f.type !== 3 || !test(f.properties)) continue
      for (const rings of classifyRings(f.loadGeometry())) {
        const shapes = rings.map((r) => r.slice(0, -1).map((p) => new Vector2(...project(p.x, p.y)))).filter((r) => r.length > 2)
        if (!shapes.length) continue
        const at = pos.length / 3
        for (const r of shapes) for (const p of r) pos.push(p.x, y, p.y)
        for (const t of ShapeUtils.triangulateShape(shapes[0], shapes.slice(1))) index.push(at + t[0], at + t[1], at + t[2])
      }
    }
  }
  return { pos: new Float32Array(pos), index: new Uint32Array(index) }
}

function streams(layer, project) {
  const out = []
  if (layer) {
    for (let i = 0; i < layer.length; i++) {
      for (const line of layer.feature(i).loadGeometry()) {
        for (let k = 1; k < line.length; k++) {
          const a = project(line[k - 1].x, line[k - 1].y); const b = project(line[k].x, line[k].y)
          out.push(a[0], 0.08, a[1], b[0], 0.08, b[1])
        }
      }
    }
  }
  return new Float32Array(out)
}

self.onmessage = async ({ data: { id, url, x, y, minArea, withMinor } }) => {
  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const { layers } = new VectorTile(new PbfReader(new Uint8Array(await res.arrayBuffer())))
    const project = tileProjector(x, y, 4096)
    const out = {
      buildings: layers.building ? buildings(layers.building, project, minArea) : null,
      roads: layers.transportation ? roads(layers.transportation, project, withMinor) : null,
      water: areas([[layers.water, () => true]], project, 0.05),
      green: areas([
        [layers.landcover, (p) => p.class === 'wood' || p.class === 'grass' || p.class === 'farmland'],
        [layers.park, () => true],
        [layers.landuse, (p) => p.class === 'pitch' || p.class === 'cemetery' || p.class === 'stadium'],
      ], project, 0.03),
      streams: streams(layers.waterway, project),
    }
    const buffers = [out.buildings, out.roads, out.water, out.green].flatMap((g) => (g ? Object.values(g).map((a) => a.buffer) : []))
    self.postMessage({ id, ...out }, [...buffers, out.streams.buffer])
  } catch (e) {
    self.postMessage({ id, error: String(e) })
  }
}
