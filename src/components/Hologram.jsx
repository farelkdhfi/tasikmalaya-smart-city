import {
  AdditiveBlending, BufferAttribute, BufferGeometry, Color, CylinderGeometry, DoubleSide, Group, LineSegments, Mesh, NormalBlending, PerspectiveCamera, Points, Scene, ShaderMaterial, WebGLRenderer,
} from 'three'
import { useEffect, useRef } from 'react'

const RIBS = 20
const RINGS = 14

// Bentuk kanopi payung: s dari pucuk (0) ke tepi (1), a sudut keliling.
const SHAPE = /* glsl */`
  uniform float uOpen; uniform float uTime; uniform float uLevel;
  vec3 canopy(float s, float a){
    float tilt=mix(.13,1.24,uOpen);
    float bend=tilt*(.86+.2*s);
    float rib=1.-.05*uOpen*s*(1.-abs(cos(a*${RIBS / 2}.)));
    float r=sin(bend)*s*1.55*rib;
    float y=1.02-cos(bend)*s*1.55;
    y+=uLevel*.17*s*s*sin(a*5.+uTime*7.)+uLevel*.08*s*sin(s*14.-uTime*11.);
    return vec3(cos(a)*r,y,sin(a)*r);
  }`

const shaders = {
  skin: {
    vertexShader: `${SHAPE} attribute vec2 polar; varying vec2 vP; varying vec3 vPos;
      void main(){ vP=polar; vec3 p=canopy(polar.x,polar.y); vPos=p; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    // Motif bunga lukisan tangan pada payung geulis.
    fragmentShader: `uniform vec3 uA; uniform vec3 uB; uniform float uTime; uniform float uLevel; varying vec2 vP; varying vec3 vPos;
      float flower(vec2 q, float n){ float r=length(q); float t=atan(q.y,q.x); float e=.62+.3*cos(t*n); return smoothstep(.09,.0,abs(r-e))+smoothstep(.24,.12,r); }
      void main(){
        float a=vP.y/6.28318*10.; float s=vP.x;
        vec2 q=vec2((fract(a)-.5)*2.*(.55+s*.9),(s-.66)*7.6);
        float f=flower(q,5.);
        vec2 q2=vec2((fract(a+.5)-.5)*2.*(.5+s*.9),(s-.36)*10.);
        f+=flower(q2,4.)*.7;
        float band=smoothstep(.02,.0,abs(s-.9))+smoothstep(.014,.0,abs(s-.16))+smoothstep(.012,.0,abs(s-.985));
        float scan=.72+.28*sin(vPos.y*70.-uTime*5.);
        vec3 col=mix(uB,uA,smoothstep(.0,.85,s));
        float light=.55+.45*cos(vP.y*20.);
        col*=.42+.28*light+uLevel*.3;
        col=mix(col,vec3(1.,.96,.84),clamp(f*.8+band*.7,0.,1.));
        gl_FragColor=vec4(col*scan*1.1,clamp(.5+f*.4+band*.4,0.,.94));
      }`,
  },
  wire: {
    vertexShader: `${SHAPE} attribute vec2 polar; attribute float kind; varying float vS;
      void main(){ vS=polar.x; vec3 p;
        if(kind<.5) p=canopy(polar.x,polar.y);
        else if(kind<1.5){ vec3 c=canopy(.52,polar.y); p=mix(vec3(0.,mix(-.45,.42,uOpen),0.),c,polar.x); }
        else p=vec3(0.,polar.x,0.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    fragmentShader: 'uniform vec3 uA; varying float vS; void main(){ gl_FragColor=vec4(uA,.5); }',
  },
  pole: {
    vertexShader: 'varying float vY; void main(){ vY=position.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform vec3 uA; uniform float uTime; varying float vY; void main(){ gl_FragColor=vec4(uA,.55+.45*step(.5,fract(vY*3.-uTime*.8))); }',
  },
  dust: {
    vertexShader: `${SHAPE} attribute vec4 seed; uniform float uPx; uniform float uFlow; varying float vA;
      void main(){
        // Butiran menetes dari tepi kanopi seperti air hujan, atau naik saat berpikir.
        float t=fract(seed.x+uTime*(.1+seed.y*.14)*(1.+abs(uFlow)));
        vec3 rim=canopy(1.,seed.z*6.28318);
        vec3 p=vec3(rim.x,rim.y-t*(1.9+seed.w*.5),rim.z)*vec3(1.+seed.w*.05,1.,1.+seed.w*.05);
        if(uFlow>.5){ float a=seed.z*6.28318+uTime*(1.+seed.y*2.); float r=(1.-t)*(.5+seed.w); p=vec3(cos(a)*r,-1.1+t*2.3,sin(a)*r); }
        vA=sin(t*3.14159);
        vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=uPx*(1.2+seed.w*2.2)/-m.z; }`,
    fragmentShader: 'uniform vec3 uA; varying float vA; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(uA,smoothstep(.5,.0,d)*vA*.9); }',
  },
  base: {
    vertexShader: 'varying vec2 vU; attribute vec2 polar; void main(){ vU=polar; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform vec3 uA; uniform float uTime; uniform float uLevel; varying vec2 vU;
      void main(){ float r=vU.x; float w=fract(uTime*.3); float k=smoothstep(.05,.0,abs(r-w))*(1.-w)*(.5+uLevel)+smoothstep(.014,.0,abs(r-.62))+smoothstep(.03,.0,abs(r-.96))*step(.5,fract(vU.y*7.6394+uTime*.12))+(1.-r)*.16; gl_FragColor=vec4(uA,k*.7); }`,
  },
}

const MOODS = {
  idle: { open: 0.84, spin: 0.22, level: 0.03, flow: 0, a: '#f7c74e', b: '#ff5a4d' },
  listening: { open: 1, spin: 0.08, level: 0.12, flow: 0, a: '#fff3d6', b: '#e9b949' },
  thinking: { open: 0.3, spin: 3.4, level: 0.1, flow: 1, a: '#f7c74e', b: '#ffffff' },
  speaking: { open: 0.95, spin: 0.45, level: 0.5, flow: 0, a: '#f7c74e', b: '#ff5a4d' },
  alert: { open: 1, spin: 0.9, level: 0.6, flow: 0, a: '#ff7a6b', b: '#ff2f3d' },
}

function geometries() {
  const skin = new BufferGeometry(); const sp = []; const si = []
  const seg = RIBS * 6
  for (let j = 0; j <= RINGS * 2; j++) for (let i = 0; i <= seg; i++) sp.push(j / (RINGS * 2), (i / seg) * Math.PI * 2)
  for (let j = 0; j < RINGS * 2; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i; si.push(a, a + 1, a + seg + 1, a + 1, a + seg + 2, a + seg + 1) }
  skin.setAttribute('polar', new BufferAttribute(new Float32Array(sp), 2))
  skin.setAttribute('position', new BufferAttribute(new Float32Array((sp.length / 2) * 3), 3))
  skin.setIndex(si)

  const wire = new BufferGeometry(); const wp = []; const wk = []
  const put = (s1, a1, s2, a2, k) => { wp.push(s1, a1, s2, a2); wk.push(k, k) }
  for (let i = 0; i < RIBS; i++) {
    const a = (i / RIBS) * Math.PI * 2
    for (let j = 0; j < RINGS; j++) put(j / RINGS, a, (j + 1) / RINGS, a, 0)
    put(0, a, 1, a, 1)
  }
  for (const s of [0.16, 0.9, 1]) for (let i = 0; i < seg; i++) put(s, (i / seg) * Math.PI * 2, s, ((i + 1) / seg) * Math.PI * 2, 0)
  put(-1.25, 0, 1.12, 0, 2)
  wire.setAttribute('polar', new BufferAttribute(new Float32Array(wp), 2))
  wire.setAttribute('kind', new BufferAttribute(new Float32Array(wk), 1))
  wire.setAttribute('position', new BufferAttribute(new Float32Array((wp.length / 2) * 3), 3))

  const n = 420
  const dust = new BufferGeometry()
  dust.setAttribute('seed', new BufferAttribute(new Float32Array(n * 4).map(() => Math.random()), 4))
  dust.setAttribute('position', new BufferAttribute(new Float32Array(n * 3), 3))

  const base = new BufferGeometry(); const bp = []; const bv = []; const bi = []
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2
    bp.push(0, a, 1, a); bv.push(0, -1.3, 0, Math.cos(a) * 1.15, -1.3, Math.sin(a) * 1.15)
    if (i < 72) bi.push(i * 2, i * 2 + 1, i * 2 + 3)
  }
  base.setAttribute('polar', new BufferAttribute(new Float32Array(bp), 2))
  base.setAttribute('position', new BufferAttribute(new Float32Array(bv), 3))
  base.setIndex(bi)
  const pole = new CylinderGeometry(0.026, 0.026, 2.3, 10, 1, true).translate(0, -0.15, 0)
  return { skin, wire, dust, base, pole }
}

function start(canvas, mood, kick) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true })
  const dpr = Math.min(devicePixelRatio || 1, 1.75)
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  const scene = new Scene()
  const camera = new PerspectiveCamera(34, 1, 0.1, 30)
  const m0 = MOODS[mood.current] ?? MOODS.idle
  const u = { uOpen: { value: 0 }, uTime: { value: 0 }, uLevel: { value: 0 }, uFlow: { value: 0 }, uPx: { value: 10 }, uA: { value: new Color(m0.a) }, uB: { value: new Color(m0.b) } }
  const mat = (s, blending = AdditiveBlending) => new ShaderMaterial({ ...s, uniforms: u, transparent: true, depthWrite: false, depthTest: false, blending, side: DoubleSide })
  const g = geometries()
  const umbrella = new Group(); const tilt = new Group()
  const pole = new Mesh(g.pole, mat(shaders.pole)); const skin = new Mesh(g.skin, mat(shaders.skin, NormalBlending)); const wire = new LineSegments(g.wire, mat(shaders.wire))
  pole.renderOrder = 1; skin.renderOrder = 2; wire.renderOrder = 3
  umbrella.add(pole, skin, wire)
  tilt.add(umbrella)
  const drops = new Points(g.dust, mat(shaders.dust))
  scene.add(tilt, drops, new Mesh(g.base, mat(shaders.base)))
  scene.traverse((o) => { o.frustumCulled = false })
  camera.position.set(0, 2.5, 6); camera.lookAt(0, -0.14, 0)

  const resize = () => {
    const w = canvas.clientWidth; const h = canvas.clientHeight
    if (!w || !h) return
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false)
    camera.aspect = w / h
    // Payung selalu muat, baik di wadah lebar maupun tinggi.
    camera.fov = w / h >= 1.12 ? 34 : (2 * Math.atan((Math.tan((17 * Math.PI) / 180) * 1.12) / (w / h)) * 180) / Math.PI
    camera.updateProjectionMatrix()
    u.uPx.value = (h * dpr) / 34
  }
  const ro = new ResizeObserver(resize); ro.observe(canvas); resize()
  const pointer = { x: 0, y: 0 }
  const move = (e) => { const r = canvas.getBoundingClientRect(); pointer.x = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / innerWidth * 2)); pointer.y = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / innerHeight * 2)) }
  window.addEventListener('pointermove', move)

  let raf; let last = performance.now(); let spin = 0; let burst = 0; let seen = kick.current; let shown = true
  const ca = new Color(); const cb = new Color()
  const io = new IntersectionObserver(([e]) => { shown = e.isIntersecting }); io.observe(canvas)
  const frame = (t) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (t - last) / 1000); last = t
    if (!shown) return
    const m = MOODS[mood.current] ?? MOODS.idle
    if (seen !== kick.current) { seen = kick.current; burst = 1 }
    burst *= Math.exp(-dt * 2.2)
    const k = 1 - Math.exp(-dt * 4.2)
    u.uTime.value += still ? 0 : dt
    const talk = mood.current === 'speaking' || mood.current === 'alert' ? 0.55 + 0.45 * Math.sin(t * 0.011) * Math.sin(t * 0.0047 + 1) : 1
    u.uOpen.value += (Math.min(1, m.open - burst * 0.55) - u.uOpen.value) * k
    u.uLevel.value += (m.level * talk + burst * 0.5 - u.uLevel.value) * k * 1.5
    u.uFlow.value = m.flow
    u.uA.value.lerp(ca.set(m.a), k); u.uB.value.lerp(cb.set(m.b), k)
    spin += (still ? 0 : dt) * (m.spin + burst * 9)
    umbrella.rotation.y = spin
    tilt.rotation.z += (-0.16 - pointer.x * 0.3 - tilt.rotation.z) * k * 0.6
    tilt.rotation.x += (0.24 + pointer.y * 0.28 - tilt.rotation.x) * k * 0.6
    tilt.position.y = still ? 0 : Math.sin(t * 0.0011) * 0.05
    renderer.render(scene, camera)
  }
  raf = requestAnimationFrame(frame)
  return () => {
    cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener('pointermove', move)
    Object.values(g).forEach((x) => x.dispose()); renderer.dispose()
  }
}

export default function Hologram({ mood = 'idle', className = '', onTap }) {
  const canvas = useRef(null)
  const state = useRef(mood)
  const kick = useRef(0)
  useEffect(() => { state.current = mood }, [mood])
  useEffect(() => {
    try { return start(canvas.current, state, kick) } catch { return undefined }
  }, [])
  return <canvas ref={canvas} className={`${className} ${onTap ? 'cursor-pointer' : ''}`} onClick={onTap && (() => { kick.current++; onTap() })} aria-hidden="true" />
}
