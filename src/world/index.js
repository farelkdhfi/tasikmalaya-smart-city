import {
  AdditiveBlending, BackSide, BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry, DoubleSide, DynamicDrawUsage, Group, InstancedBufferAttribute,
  InstancedBufferGeometry, InstancedMesh, LineBasicMaterial, LineSegments, Matrix4, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial,
  SphereGeometry, HalfFloatType, Vector2, Vector3, Vector4, WebGLRenderer, WebGLRenderTarget,
} from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { ORIGIN, tileOf, toLatLng, toWorld } from './geo'
import * as S from './shaders'
import { palette } from './sky'
import { VIEWS } from './views'

const TONES = { brand: '#ffffff', danger: '#ff5a5f', ok: '#5fe0a4', warn: '#ffb13d', gold: '#ffc545', muted: '#8d8b87' }
const RAD = Math.PI / 180
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

export class World {
  constructor(canvas, labels, { still = false, mobile = false, onProgress = () => {} } = {}) {
    this.canvas = canvas; this.labelBox = labels; this.still = still; this.mobile = mobile; this.onProgress = onProgress
    this.renderer = new WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance' })
    this.dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.35 : 1.6)
    this.scene = new Scene()
    this.camera = new PerspectiveCamera(42, 1, 1.5, 6500)
    this.clock = 0; this.active = true; this.frameMs = 16; this.slow = 0
    this.colors = Object.fromEntries(['zenith', 'fog', 'sun', 'amb', 'wall', 'roof', 'ground', 'road', 'peak'].map((k) => [k, new Color()]))
    this.env = { sunrise: 5.6, sunset: 18, cloud: 0.4, rain: 0, wind: 5, windDir: 200, hours: null }
    this.light = { hour: null, target: null, cloud: 0.4, rain: 0 }
    this.forecast = null
    const c = this.colors
    this.uniforms = {
      uSunDir: { value: new Vector3(0, 1, 0) }, uSunCol: { value: c.sun }, uAmb: { value: c.amb }, uFog: { value: c.fog }, uFogFar: { value: 1500 },
      uNight: { value: 1 }, uTime: { value: 0 }, uPulse: { value: new Vector4(0, 0, 9999, 0) }, uPulseCol: { value: new Color(TONES.brand) }, uGrow: { value: 0 },
      uWall: { value: c.wall }, uRoof: { value: c.roof }, uRoad: { value: c.road }, uCloud: { value: 0.4 }, uZenith: { value: c.zenith },
    }
    this.cam = { x: 0, z: 0, r: 420, az: -28 * RAD, pol: 66 * RAD, sx: 0, sy: 0 }
    this.drag = { az: 0, pol: 0, vaz: 0, r: 1 }
    this.markers = new Map(); this.extras = new Group(); this.scene.add(this.extras)
    this.buildStatic()
    if (!mobile) this.buildGlow()
    this.bindInput()
    this.resize = this.resize.bind(this)
    this.observer = new ResizeObserver(this.resize); this.observer.observe(canvas)
    this.resize()
    this.frame = this.frame.bind(this)
    this.last = performance.now()
    this.raf = requestAnimationFrame(this.frame)
    this.loadTiles()
  }

  // Pendar cahaya lampu kota. Bagian pertama yang dimatikan kalau perangkat kewalahan.
  buildGlow() {
    const target = new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples: 4 })
    this.composer = new EffectComposer(this.renderer, target)
    this.composer.addPass(new RenderPass(this.scene, this.camera))
    this.bloom = new UnrealBloomPass(new Vector2(4, 4), 0.42, 0.5, 0.62)
    this.composer.addPass(this.bloom)
    this.composer.addPass(new OutputPass())
  }

  mat(shader, uniforms = {}, opts = {}) {
    return new ShaderMaterial({ ...shader, uniforms: { ...this.uniforms, ...uniforms }, ...opts })
  }

  glow(shader, uniforms, opts) {
    return this.mat(shader, uniforms, { transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, ...opts })
  }

  buildStatic() {
    const dome = new Mesh(new SphereGeometry(10, 40, 24), this.mat(S.sky, {}, { side: BackSide, depthWrite: false }))
    dome.frustumCulled = false; dome.renderOrder = -10
    this.scene.add(dome)

    // Dataran kota dikelilingi pegunungan asli: Galunggung, Telaga Bodas, Sawal, dan Cikuray.
    const peaks = [[-7.25, 108.058, 217, 330, 95], [-7.208, 108.069, 220, 300, 0], [-7.2, 108.27, 176, 330, 0], [-7.322, 107.86, 282, 420, 0], [-7.34, 107.94, 180, 480, 0]]
      .map(([lat, lng, h, s, crater]) => ({ p: toWorld([lat, lng]), h, s, crater }))
    const g = new PlaneGeometry(9000, 9000, this.mobile ? 130 : 200, this.mobile ? 130 : 200)
    g.rotateX(-Math.PI / 2)
    const a = g.attributes.position
    const wave = (x, z) => Math.sin(x * 0.0061 + z * 0.0037) * Math.cos(z * 0.0072 - x * 0.0021)
    for (let i = 0; i < a.count; i++) {
      const x = a.getX(i); const z = a.getZ(i)
      const d = Math.hypot(x, z)
      const rim = clamp((d - 780) / 1600, 0, 1)
      let h = rim * (26 + wave(x, z) * 22 + wave(x * 2.7, z * 2.3) * 12)
      for (const m of peaks) {
        const q = Math.hypot(x - m.p[0], z - m.p[1])
        const cone = Math.exp(-((q / m.s) ** 1.25)) * m.h * 1.25
        h += cone * (1 + wave(x * 5, z * 5) * 0.12)
        if (m.crater) h -= Math.exp(-((q / m.crater) ** 2)) * m.h * 0.42
      }
      a.setY(i, d < 760 ? 0 : h)
    }
    this.scene.add(new Mesh(g, this.mat(S.terrain, { uBase: { value: this.colors.ground }, uPeak: { value: this.colors.peak } })))

    this.city = new Group(); this.scene.add(this.city)
    this.buildingMat = this.mat(S.building)
    this.roadMat = this.mat(S.road, {}, { side: DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
    this.greenMat = this.mat(S.flat, { uBase: { value: new Color('#12241a') }, uGlow: { value: 0 }, uWater: { value: 0 } }, { side: DoubleSide })
    this.waterMat = this.mat(S.flat, { uBase: { value: new Color('#17191a') }, uGlow: { value: 0.2 }, uWater: { value: 1 } }, { side: DoubleSide })
    this.minorMat = new LineBasicMaterial({ color: '#3a3733', transparent: true, opacity: 0.5 })
    this.lamp = new Color('#ff9d3a')
    this.streamMat = new LineBasicMaterial({ color: '#4b5052', transparent: true, opacity: 0.6 })

    const n = this.mobile ? 1600 : 4200
    const sg = new InstancedBufferGeometry()
    sg.setAttribute('position', new BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0]), 3))
    const seed = new Float32Array(n * 4).map(() => Math.random())
    sg.setAttribute('seed', new InstancedBufferAttribute(seed, 4))
    sg.instanceCount = 0
    this.streaks = new LineSegments(sg, this.glow(S.streak, {
      uVel: { value: new Vector3(4, -90, 2) }, uLen: { value: 2.6 }, uCenter: { value: new Vector3() }, uBox: { value: new Vector3(150, 90, 150) }, uCol: { value: new Color('#d9dcde') }, uOpacity: { value: 0.4 },
    }))
    this.streaks.frustumCulled = false; this.streakMax = n
    this.scene.add(this.streaks)

    this.dome = new Mesh(new SphereGeometry(1, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2), this.glow(S.dome, { uCol: { value: new Color(TONES.brand) }, uShow: { value: 0 } }))
    this.dome.visible = false
    this.scene.add(this.dome)

    this.routeLine = new Mesh(new BufferGeometry(), this.glow(S.line, { uCol: { value: new Color(TONES.gold) }, uHead: { value: 0 } }, { depthTest: false }))
    this.routeLine.visible = false; this.routeLine.renderOrder = 5; this.routeLine.frustumCulled = false
    this.scene.add(this.routeLine)

    this.bars = new InstancedMesh(new BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new MeshBasicMaterial({ transparent: true, opacity: 0.86 }), 24)
    this.bars.instanceMatrix.setUsage(DynamicDrawUsage); this.bars.visible = false; this.bars.frustumCulled = false
    this.scene.add(this.bars)
  }

  // ---------- Peta ----------
  async loadTiles() {
    try {
      const info = await (await fetch('https://tiles.openfreemap.org/planet')).json()
      const [cx, cy] = tileOf(ORIGIN)
      const reach = this.mobile ? 1 : 2
      const tiles = []
      for (let dx = -reach; dx <= reach; dx++) for (let dy = -reach; dy <= reach; dy++) tiles.push({ x: cx + dx, y: cy + dy, far: Math.max(Math.abs(dx), Math.abs(dy)) })
      tiles.sort((a, b) => a.far - b.far || Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy))
      const near = tiles.filter((t) => t.far < 2).length
      let done = 0
      this.worker = new Worker(new URL('./tile.worker.js', import.meta.url), { type: 'module' })
      this.worker.onmessage = ({ data }) => {
        if (!data.error) this.addTile(data)
        else this.failed = (this.failed ?? 0) + 1
        done++
        this.onProgress(Math.min(1, done / near))
        if (done === near) this.growing = true
        if (done === tiles.length) { this.worker.terminate(); this.worker = null }
      }
      this.worker.onerror = () => { this.onProgress(1); this.growing = true }
      tiles.forEach((t, id) => this.worker.postMessage({
        id, x: t.x, y: t.y, url: info.tiles[0].replace('{z}', 14).replace('{x}', t.x).replace('{y}', t.y),
        minArea: t.far > 1 ? 0.9 : 0.25, withMinor: t.far < 2,
      }))
    } catch {
      this.onProgress(1); this.growing = true
    }
  }

  geometry(data, extra) {
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(data.pos, 3))
    if (extra) g.setAttribute(extra[0], new BufferAttribute(data[extra[1]], 3))
    if (data.index) g.setIndex(new BufferAttribute(data.index, 1))
    return g
  }

  addTile({ buildings, roads, water, green, streams }) {
    const add = (obj) => { obj.matrixAutoUpdate = false; this.city.add(obj) }
    if (green.pos.length) add(new Mesh(this.geometry(green), this.greenMat))
    if (water.pos.length) add(new Mesh(this.geometry(water), this.waterMat))
    if (roads?.pos.length) add(new Mesh(this.geometry(roads, ['flow', 'uv']), this.roadMat))
    if (roads?.minor.length) add(new LineSegments(this.geometry({ pos: roads.minor }), this.minorMat))
    if (streams.length) add(new LineSegments(this.geometry({ pos: streams }), this.streamMat))
    if (buildings?.pos.length) add(new Mesh(this.geometry(buildings, ['info', 'info']), this.buildingMat))
  }

  // ---------- Perintah dari halaman ----------
  setActive(on) {
    if (on && !this.active) { this.last = performance.now(); this.raf = requestAnimationFrame(this.frame) }
    this.active = on
  }

  setView(view, instant = false) {
    const v = typeof view === 'string' ? VIEWS[view.toLowerCase().replace(/(.)\/$/, '$1')] ?? VIEWS['/data'] : { ...VIEWS['/transport'], az: this.cam.az / RAD, pol: 56, shift: view.shift ?? [0, 0], r: 70, ...view }
    const [x, z] = toWorld(v.point)
    const wide = window.innerWidth >= 1024
    const shift = wide ? v.shift ?? [0, 0] : [0, 0]
    const to = { x, z, r: v.r * (wide ? 1 : 1.25), az: v.az * RAD, pol: v.pol * RAD, sx: shift[0], sy: shift[1] }
    const from = { ...this.cam, az: this.cam.az + this.drag.az, pol: this.cam.pol + this.drag.pol, r: this.cam.r * this.drag.r }
    while (to.az - from.az > Math.PI) to.az -= Math.PI * 2
    while (to.az - from.az < -Math.PI) to.az += Math.PI * 2
    this.drag = { az: 0, pol: 0, vaz: 0, r: 1 }
    if (instant || this.still) {
      this.cam = to; this.flight = null
      if (instant && !this.still) { this.cam = { ...to, r: to.r * 2.1, pol: 38 * RAD }; this.flight = { from: { ...this.cam }, to, t: 0, d: 3.6 } }
      this.dirty = true
      return
    }
    const far = Math.hypot(to.x - from.x, to.z - from.z)
    this.flight = { from, to, t: 0, d: clamp(1.3 + far / 260, 1.3, 2.8), hop: far * 0.35 }
  }

  setEnv(env) { this.env = { ...this.env, ...env }; this.dirty = true }
  setForecast(hour) { this.forecast = hour; this.dirty = true }
  zoom(f) { this.drag.r = clamp(this.drag.r * f, 0.35, 2.6); this.dirty = true }

  pulse(point, tone = 'brand') {
    const [x, z] = Array.isArray(point) ? toWorld(point) : [this.cam.x, this.cam.z]
    this.uniforms.uPulseCol.value.set(TONES[tone] ?? tone)
    this.ringWave = { x, z, t: 0 }
    this.dirty = true
  }

  setScene(scene = {}) {
    this.sceneData = scene
    this.setMarkers(scene.markers ?? [])
    this.setRoute(scene.route)
    this.setBars(scene.bars)
    this.setArcs(scene.arcs)
    this.groundClick = scene.onGround ?? null
    this.canvas.style.cursor = scene.onGround ? 'crosshair' : 'grab'
    this.greenMat.uniforms.uGlow.value = scene.green ? 1.6 : 0
    if (scene.dome) {
      const [x, z] = toWorld(scene.dome.point)
      this.dome.position.set(x, 0, z); this.dome.scale.setScalar(scene.dome.r)
      this.dome.material.uniforms.uCol.value.set(TONES[scene.dome.tone] ?? TONES.brand)
    }
    this.domeOn = Boolean(scene.dome)
    this.windOn = Boolean(scene.wind)
    if (scene.pulse) this.pulse(scene.pulse.point, scene.pulse.tone)
    this.dirty = true
  }

  setMarkers(list) {
    const keep = new Set()
    list.forEach((m, order) => {
      keep.add(m.id)
      let o = this.markers.get(m.id)
      if (!o) {
        const col = { value: new Color() }; const on = { value: 0 }
        const group = new Group()
        const beam = new Mesh(new CylinderGeometry(0.28, 0.42, 1, 10, 1, true).translate(0, 0.5, 0), this.glow(S.beam, { uCol: col, uOn: on }))
        const ring = new Mesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), this.glow(S.ripple, { uCol: col, uOn: on }, { depthTest: false }))
        ring.position.y = 0.4; ring.renderOrder = 4
        group.add(beam, ring)
        this.scene.add(group)
        const el = document.createElement('button')
        el.type = 'button'; el.className = 'pin'
        el.append(document.createElement('strong'), document.createElement('span'))
        el.addEventListener('click', () => this.markers.get(m.id)?.data.onClick?.())
        el.addEventListener('pointerenter', () => { on.value = 1 })
        el.addEventListener('pointerleave', () => { on.value = 0 })
        this.labelBox.append(el)
        o = { group, beam, ring, el, col, size: new Vector2() }
        this.markers.set(m.id, o)
      }
      const [x, z] = m.pos ?? toWorld(m.point)
      const h = m.height ?? 13
      o.data = m; o.order = order; o.top = h
      o.group.position.set(x, 0, z)
      const s = m.scale ?? 1
      o.beam.scale.set(s, h, s); o.ring.scale.setScalar(11 * s)
      o.col.value.set(TONES[m.tone] ?? m.tone ?? TONES.brand)
      o.el.style.setProperty('--tone', TONES[m.tone] ?? m.tone ?? TONES.brand)
      o.el.children[0].textContent = m.label ?? ''
      o.el.children[1].textContent = m.sub ?? ''
      o.el.disabled = !m.onClick
      o.size.set(0, 0)
    })
    for (const [id, o] of this.markers) {
      if (keep.has(id)) continue
      this.scene.remove(o.group); o.el.remove()
      o.group.children.forEach((c) => { c.geometry.dispose(); c.material.dispose() })
      this.markers.delete(id)
    }
  }

  ribbon(pts, width) {
    const pos = []; const flow = []; const index = []
    let u = 0
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)]; const b = pts[Math.min(pts.length - 1, i + 1)]
      const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1
      const nx = (-(b[2] - a[2]) / l) * width; const nz = ((b[0] - a[0]) / l) * width
      if (i) u += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2])
      pos.push(pts[i][0] + nx, pts[i][1], pts[i][2] + nz, pts[i][0] - nx, pts[i][1], pts[i][2] - nz)
      flow.push(u, 1, 0, u, -1, 0)
      if (i) { const k = i * 2; index.push(k - 2, k, k - 1, k - 1, k, k + 1) }
    }
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
    g.setAttribute('flow', new BufferAttribute(new Float32Array(flow), 3))
    g.setIndex(index)
    return { g, length: u }
  }

  setRoute(line) {
    if (line === this.routeKey) return
    this.routeKey = line
    this.routeLine.visible = Boolean(line?.length > 1)
    if (!this.routeLine.visible) return
    const pts = line.map((p) => { const [x, z] = toWorld(p); return [x, 1.4, z] })
    const { g, length } = this.ribbon(pts, 1.5)
    this.routeLine.geometry.dispose(); this.routeLine.geometry = g
    this.routeLen = length
    this.routeLine.material.uniforms.uHead.value = this.still ? length : 0
    const xs = pts.map((p) => p[0]); const zs = pts.map((p) => p[2])
    const x = (Math.min(...xs) + Math.max(...xs)) / 2; const z = (Math.min(...zs) + Math.max(...zs)) / 2
    const span = Math.max(Math.max(...xs) - Math.min(...xs), (Math.max(...zs) - Math.min(...zs)) * 1.5, 40)
    this.setView({ point: toLatLng(x, z), r: clamp(span * 1.6, 90, 1200), az: 0, pol: 36 })
  }

  setArcs(arcs) {
    this.arcGroup?.children.forEach((c) => { c.geometry.dispose(); c.material.dispose() })
    if (this.arcGroup) this.scene.remove(this.arcGroup)
    this.arcGroup = null
    if (!arcs?.length) return
    this.arcGroup = new Group()
    for (const [a, b, tone] of arcs) {
      const [ax, az] = toWorld(a); const [bx, bz] = toWorld(b)
      const d = Math.hypot(bx - ax, bz - az)
      const pts = Array.from({ length: 33 }, (_, i) => { const t = i / 32; return [ax + (bx - ax) * t, 1 + Math.sin(Math.PI * t) * d * 0.32, az + (bz - az) * t] })
      this.arcGroup.add(new Mesh(this.ribbon(pts, 0.42).g, this.glow(S.line, { uCol: { value: new Color(TONES[tone] ?? TONES.brand) }, uHead: { value: 1e6 } })))
    }
    this.scene.add(this.arcGroup)
  }

  // bars: { point, items: [{ value 0..1, tone 0..1 }] }
  setBars(bars) {
    this.bars.visible = Boolean(bars)
    if (!bars) return
    const [cx, cz] = toWorld(bars.point)
    const m = new Matrix4(); const lo = new Color('#ffc65c'); const hi = new Color('#ffffff'); const col = new Color()
    bars.items.slice(0, 24).forEach((b, i) => {
      const a = (-90 + (i - 11.5) * 7) * RAD
      m.makeRotationY(-a).scale(new Vector3(5, 5 + b.value * 46, 5)).setPosition(cx + Math.cos(a) * 125, 0, cz + Math.sin(a) * 125)
      this.bars.setMatrixAt(i, m)
      this.bars.setColorAt(i, col.copy(lo).lerp(hi, b.tone))
    })
    this.bars.instanceMatrix.needsUpdate = true
    this.bars.instanceColor.needsUpdate = true
  }

  // ---------- Masukan ----------
  bindInput() {
    const el = this.canvas
    let p = null
    this.onDown = (e) => { p = { x: e.clientX, y: e.clientY, moved: 0 }; el.setPointerCapture(e.pointerId) }
    this.onMove = (e) => {
      if (!p) return
      const dx = e.clientX - p.x; const dy = e.clientY - p.y
      p.x = e.clientX; p.y = e.clientY; p.moved += Math.abs(dx) + Math.abs(dy)
      this.drag.vaz = -dx * 0.004
      this.drag.az -= dx * 0.004
      const pol = this.cam.pol + this.drag.pol - dy * 0.003
      this.drag.pol = clamp(pol, 14 * RAD, 82 * RAD) - this.cam.pol
      this.dirty = true
    }
    this.onUp = (e) => {
      if (p && p.moved < 6 && e.type === 'pointerup') this.tap(e)
      p = null
    }
    el.addEventListener('pointerdown', this.onDown)
    el.addEventListener('pointermove', this.onMove)
    el.addEventListener('pointerup', this.onUp)
    el.addEventListener('pointercancel', this.onUp)
    this.dragging = () => p !== null
  }

  tap(e) {
    const r = this.canvas.getBoundingClientRect()
    const v = new Vector3(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1, 0.5).unproject(this.camera).sub(this.camera.position)
    if (v.y >= 0) return
    const t = -this.camera.position.y / v.y
    const x = this.camera.position.x + v.x * t; const z = this.camera.position.z + v.z * t
    if (Math.hypot(x, z) > 1500) return
    const point = toLatLng(x, z)
    this.pulse(point, 'gold')
    this.groundClick?.(point)
  }

  resize() {
    const w = this.canvas.clientWidth; const h = this.canvas.clientHeight
    if (!w || !h) return
    this.w = w; this.h = h
    this.renderer.setPixelRatio(this.dpr)
    this.renderer.setSize(w, h, false)
    if (this.composer) {
      this.composer.setPixelRatio(this.dpr); this.composer.setSize(w, h)
      this.bloom.setSize((w * this.dpr) / 2, (h * this.dpr) / 2)
    }
    this.camera.aspect = w / h
    this.dirty = true
  }

  // ---------- Bingkai ----------
  hourState() {
    const e = this.env
    if (this.forecast) return { hour: this.forecast.hour, cloud: this.forecast.cloud, rain: this.forecast.rain }
    const d = new Date(Date.now() + 7 * 36e5)
    return { hour: d.getUTCHours() + d.getUTCMinutes() / 60, cloud: e.cloud, rain: e.rain }
  }

  updateSky(dt) {
    const s = this.hourState(); const l = this.light
    const k = this.still || l.hour === null ? 1 : 1 - Math.exp(-dt * 3.2)
    if (l.hour === null) l.hour = s.hour
    let dh = s.hour - l.hour
    if (dh > 12) dh -= 24
    if (dh < -12) dh += 24
    l.hour = (l.hour + dh * k + 24) % 24
    l.cloud += (s.cloud - l.cloud) * k; l.rain += (s.rain - l.rain) * k
    const { sunrise, sunset } = this.env
    const day = (l.hour - sunrise) / (sunset - sunrise)
    let el
    if (day >= 0 && day <= 1) el = Math.sin(day * Math.PI)
    else {
      const into = l.hour > sunset ? l.hour - sunset : l.hour + 24 - sunset
      el = -Math.sin((into / (24 - sunset + sunrise)) * Math.PI)
    }
    const u = this.uniforms
    u.uNight.value = palette(el, l.cloud, this.colors)
    // Matahari terbit di timur (x positif). Malam hari diganti cahaya bulan yang redup.
    const a = clamp(day, -0.05, 1.05) * Math.PI
    if (el < -0.05) u.uSunDir.value.set(-0.55, 0.62, 0.55).normalize()
    else u.uSunDir.value.set(Math.cos(a), Math.max(el, 0.02), 0.35).normalize()
    u.uCloud.value = l.cloud
    // Malam hari jalan lingkungan menyala seperti deretan lampu jalan.
    this.minorMat.color.copy(this.colors.road).multiplyScalar(1.5).lerp(this.lamp, u.uNight.value); this.minorMat.opacity = 0.3 + 0.35 * u.uNight.value
    this.renderer.setClearColor(this.colors.fog)
  }

  updateCamera(dt) {
    if (this.flight) {
      const f = this.flight
      f.t = Math.min(1, f.t + dt / f.d)
      const k = ease(f.t)
      for (const key of ['x', 'z', 'r', 'az', 'pol', 'sx', 'sy']) this.cam[key] = f.from[key] + (f.to[key] - f.from[key]) * k
      this.cam.r += Math.sin(Math.PI * k) * (f.hop ?? 0)
      if (f.t === 1) this.flight = null
    } else if (!this.still && !this.dragging()) {
      this.drag.az += this.drag.vaz + dt * 0.012
      this.drag.vaz *= Math.exp(-dt * 4)
    }
    const c = this.cam; const d = this.drag
    const pol = clamp(c.pol + d.pol, 14 * RAD, 82 * RAD); const az = c.az + d.az; const r = c.r * d.r
    this.camera.position.set(c.x + Math.sin(az) * Math.sin(pol) * r, Math.max(3, Math.cos(pol) * r), c.z + Math.cos(az) * Math.sin(pol) * r)
    this.camera.lookAt(c.x, Math.min(8, r * 0.05), c.z)
    // Geser titik tengah supaya objek utama tidak tertutup teks.
    this.camera.setViewOffset(this.w, this.h, -c.sx * this.w, -(c.sy - (this.stageShift ?? 0)) * this.h, this.w, this.h)
    this.uniforms.uFogFar.value = 1150 + r * 1.6
  }

  updateEffects(dt) {
    const u = this.uniforms
    if (this.growing && u.uGrow.value < 1) u.uGrow.value = this.still ? 1 : Math.min(1, u.uGrow.value + dt / 2.6)
    if (this.ringWave) {
      const w = this.ringWave
      w.t += dt
      const k = this.still ? 1 : w.t / 2.6
      u.uPulse.value.set(w.x, w.z, k * 260, Math.max(0, 1 - k) * 0.75)
      if (k >= 1) this.ringWave = null
    }
    if (this.routeLine.visible) {
      const h = this.routeLine.material.uniforms.uHead
      if (h.value < this.routeLen) h.value += (dt * this.routeLen) / 1.6
    }
    const show = this.dome.material.uniforms.uShow
    show.value += ((this.domeOn ? 1 : 0) - show.value) * (this.still ? 1 : 1 - Math.exp(-dt * 3))
    this.dome.visible = show.value > 0.01

    const st = this.streaks.material.uniforms
    st.uCenter.value.copy(this.camera.position)
    const dir = (this.env.windDir + 180) * RAD
    if (this.windOn) {
      const speed = 5 + this.env.wind * 1.6
      st.uVel.value.set(Math.sin(dir) * speed, -0.3, -Math.cos(dir) * speed)
      st.uLen.value = 3 + this.env.wind * 0.35; st.uOpacity.value = 0.34
      this.streaks.geometry.instanceCount = Math.round(this.streakMax * 0.3)
    } else {
      st.uVel.value.set(Math.sin(dir) * this.env.wind * 0.8, -88, -Math.cos(dir) * this.env.wind * 0.8)
      st.uLen.value = 2.6; st.uOpacity.value = 0.42
      this.streaks.geometry.instanceCount = this.still ? 0 : Math.round(this.streakMax * clamp(this.light.rain, 0, 1))
    }
    this.streaks.visible = this.streaks.geometry.instanceCount > 0
  }

  // Baca posisi panggung dan judul supaya kota terpusat di area terbuka dan label tidak menimpa teks.
  measure() {
    const stage = document.querySelector('[data-showcase]') ? null : document.querySelector('[data-stage]')
    const box = stage?.getBoundingClientRect()
    this.stageBottom = box ? box.bottom : this.h
    this.stageTop = Math.max(68, box ? box.top + 4 : 0)
    this.stageShift = box ? clamp(0.5 - (stage.offsetHeight / 2 + 40) / this.h, 0, 0.3) : 0
    this.reserved = [...document.querySelectorAll(stage || !document.querySelector('[data-showcase]') ? '[data-reserve]' : '[data-dock]')].map((e) => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom] })
  }

  updateLabels() {
    const v = new Vector3(); const placed = [...(this.reserved ?? [])]
    const limit = this.stageBottom ?? this.h
    const list = [...this.markers.values()].sort((a, b) => a.order - b.order)
    for (const o of list) {
      v.set(o.group.position.x, o.top, o.group.position.z).project(this.camera)
      const x = (v.x * 0.5 + 0.5) * this.w; const y = (-v.y * 0.5 + 0.5) * this.h
      const near = this.camera.position.distanceTo(o.group.position)
      o.beam.scale.x = o.beam.scale.z = (o.data.scale ?? 1) * clamp(near / 110, 0.7, 7)
      o.ring.scale.setScalar(11 * (o.data.scale ?? 1) * clamp(near / 130, 0.7, 6))
      if (!o.size.x) o.size.set(o.el.offsetWidth || 1, o.el.offsetHeight || 1)
      const box = [x - o.size.x / 2, y - o.size.y - 6, x + o.size.x / 2, y - 2]
      const out = v.z > 1 || box[0] < 4 || box[2] > this.w - 4 || box[1] < (this.stageTop ?? 68) || box[3] > limit
      const hit = placed.some((p) => box[0] < p[2] + 4 && box[2] > p[0] - 4 && box[1] < p[3] + 3 && box[3] > p[1] - 3)
      const hide = out || hit
      if (hide !== o.hidden) { o.el.style.visibility = hide ? 'hidden' : 'visible'; o.hidden = hide }
      if (!hide) { placed.push(box); o.el.style.transform = `translate(${Math.round(box[0])}px,${Math.round(box[1])}px)` }
    }
  }

  frame(t) {
    if (!this.active || this.dead) return
    this.raf = requestAnimationFrame(this.frame)
    const raw = t - this.last
    this.last = t
    const dt = clamp(raw / 1000, 0, 0.05)
    if (this.still) {
      // Mode tanpa gerak: gambar ulang hanya kalau ada yang berubah.
      if (!this.dirty && !this.ringWave && this.uniforms.uGrow.value >= (this.growing ? 1 : 0)) return
    } else this.uniforms.uTime.value += dt
    this.dirty = false
    if ((this.tick = (this.tick ?? 0) + 1) % 8 === 1 || this.still) this.measure()
    this.updateSky(dt); this.updateCamera(dt); this.updateEffects(dt)
    if (this.composer) this.composer.render(dt)
    else this.renderer.render(this.scene, this.camera)
    this.updateLabels()
    this.adapt(raw)
  }

  // Turunkan ketajaman kalau perangkat kewalahan.
  adapt(ms) {
    if (ms > 250 || this.uniforms.uGrow.value < 1) return
    this.frameMs += (ms - this.frameMs) * 0.05
    this.slow = this.frameMs > 30 ? this.slow + 1 : 0
    if (this.slow > 50) {
      this.slow = 0; this.frameMs = 20
      if (this.composer) { this.composer.dispose(); this.bloom.dispose(); this.composer = null; this.resize() }
      else if (this.dpr > 0.8) { this.dpr = Math.max(0.75, this.dpr * 0.78); this.resize() }
      else this.city.children.forEach((c) => { if (c.material === this.minorMat) c.visible = false })
    }
  }

  dispose() {
    this.dead = true
    cancelAnimationFrame(this.raf)
    this.worker?.terminate(); this.observer.disconnect()
    this.setMarkers([])
    this.scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.() })
    this.composer?.dispose(); this.bloom?.dispose()
    this.renderer.dispose()
  }
}
