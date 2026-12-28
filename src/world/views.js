// Posisi kamera tiap halaman. r = jarak, az = arah pandang (derajat), pol = kemiringan (0 tegak lurus dari atas).
const V = (lat, lng, r, az, pol, extra) => ({ point: [lat, lng], r, az, pol, ...extra })

export const PLACES = {
  'alun-alun': [-7.32618, 108.22426], 'masjid agung': [-7.32607, 108.21996], 'simpang lima': [-7.31997, 108.21992], stasiun: [-7.32223, 108.22394],
  dadaha: [-7.33645, 108.22145], 'situ gede': [-7.33415, 108.18711], unsil: [-7.34899, 108.22277], 'universitas siliwangi': [-7.34899, 108.22277],
  'asia plaza': [-7.34359, 108.21718], cikurubuk: [-7.33895, 108.20333], 'balai kota': [-7.31642, 108.19708], 'bale kota': [-7.31642, 108.19708], terminal: [-7.29144, 108.1919],
}

export const VIEWS = {
  '/': V(-7.3275, 108.2215, 165, 62, 75, { shift: [0.17, 0.07] }),
  'home:kota': V(-7.33, 108.2185, 95, 40, 60, { shift: [0.2, 0] }),
  'home:keamanan': V(-7.31997, 108.21992, 72, 150, 64, { shift: [-0.2, 0] }),
  'home:belajar': V(-7.349, 108.2228, 105, 215, 58, { shift: [0.2, 0] }),
  'home:asisten': V(-7.32618, 108.22426, 58, 320, 70, { shift: [-0.2, 0] }),
  '/information': V(-7.332, 108.22, 300, 0, 62),
  '/transport': V(-7.333, 108.2207, 210, 0, 34, { free: true }),
  '/health': V(-7.33217, 108.22525, 80, 35, 60),
  '/calendar': V(-7.32618, 108.22426, 62, 110, 62),
  '/recycling': V(-7.33415, 108.18711, 95, 60, 60),
  '/emergency': V(-7.3275, 108.2207, 140, 200, 58),
  '/traffic': V(-7.3255, 108.2215, 92, -10, 55),
  '/police-call-center': V(-7.31642, 108.19708, 105, 120, 60),
  '/fireman-call-center': V(-7.338, 108.2145, 85, 260, 64),
  '/regional-disaster': V(-7.3275, 108.2207, 620, -60, 62),
  '/child-protection': V(-7.33645, 108.22145, 110, 20, 60),
  '/education-center': V(-7.34899, 108.22277, 88, 200, 60),
  '/digital-footprints': V(-7.3275, 108.2207, 230, 80, 64),
  '/green': V(-7.336, 108.19, 190, 300, 58),
  '/smart-child': V(-7.33645, 108.22145, 74, 300, 60),
  '/laporan': V(-7.3275, 108.2207, 190, 10, 46),
  '/virtual-assistant': V(-7.3262, 108.222, 150, 62, 77, { shift: [-0.18, 0.1] }),
  '/data': V(-7.3275, 108.2207, 280, 140, 66),
}
