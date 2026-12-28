import * as T from 'three'
import { accommodation as a } from '../config/dimensions.ts'
import { Compartment, c } from './Compartment.ts'
import { face } from './fittings.ts'
import { floor, pressureSection } from './layout.ts'

export const sole = floor(a.ward)
export const signs = [-1, 1]
// 55. Lining in front of the frame bulbs, with a break above each bunk.
// Cross partitions close against exactly the same polygon as the ceiling.
const profile = [
  [a.front, a.top],
  [1.03, -0.345],
  [a.back, -0.918],
  [a.back, sole],
]
function screen(m: Compartment, x: number, s: number) {
  const path = new T.Shape()
  path.moveTo(-s * a.front, sole)
  for (const [z, y] of profile) path.lineTo(-s * z, y)
  path.closePath()
  m.add(
    c.oak,
    new T.ExtrudeGeometry(path, { depth: 0.04, bevelEnabled: false }).rotateY(Math.PI / 2),
    [x - 0.02, 0, 0],
  )
  m.round(c.trim, [x, (a.top + sole) / 2, s * a.front], [0.061, a.top - sole, 0.051], 0.009)
  for (const t of signs) {
    const u = x + 0.022 * t
    for (const z of [0.493, 0.876]) m.post(c.trim, u, sole, s * z, z > 0.6 ? 1.58 : 1.665, 0.009)
    for (const h of [-0.421, -1.669]) m.rod(c.trim, [u, h, s * 0.345], [u, h, s * 1.047], 0.01)
    for (const h of [-0.339, -1.57]) m.axial(c.brass, [x + 0.03 * t, h, s * 0.337], 0.007, 0.007)
  }
  m.block(x, 0.914 * s, 0.064, 1.21)
}

export function lining(m: Compartment) {
  for (const s of signs) {
    const walls =
      s < 0
        ? [a.captain, a.ward, a.chiefs, a.stores]
        : [a.listening, a.opposite, a.chiefs, a.stores]
    for (const x of walls) screen(m, x, s)
    const start = s < 0 ? a.captain : 5.84
    const length = a.end - start,
      mid = start + length / 2
    for (let i = 0; i < 3; i++) {
      const [z, y] = profile[i],
        [v, h] = profile[i + 1]
      const count = i === 2 ? 5 : 7
      for (let k = 0; k < count; k++) {
        const t = (k + 0.5) / count
        const g = new T.BoxGeometry(
          length,
          0.02,
          Math.hypot(h - y, v - z) / count - 0.0015,
        ).rotateX(Math.atan2(y - h, s * (v - z)))
        m.add(k % 3 === 0 ? c.board : c.oak, g, [mid, y + t * (h - y), s * (z + t * (v - z))])
      }
      m.axial(c.trim, [mid, y, z * s], 0.021, length)
    }
    m.block(mid, s * 1.52, length, 0.062)
    // Cable and air trunks kept above the inside corner of the sheathing.
    const z = s * 0.255
    m.axial(c.rib, [9.487, -0.098, z], 0.058, 7.39)
    for (let j = 0; j < 3; j++)
      m.axial(
        j === 2 ? c.copper : c.insulation,
        [9.487, -0.097 + 0.029 * j, s * 0.353],
        0.012,
        7.39,
      )
    for (let i = 0; i <= 10; i++) {
      const x = 5.82 + i * 0.733,
        sec = pressureSection(x)!
      const top = sec.centerY + Math.sqrt((sec.radius - 0.023) ** 2 - z * z)
      m.post(c.casing, x, -0.067, z, top + 0.067, 0.015)
      m.axial(c.casing, [x, -0.098, z], 0.065, 0.033)
      m.box(c.iron, [x, -0.091, s * 0.33], [0.024, 0.012, 0.099])
      m.post(c.iron, x, -0.098, s * 0.373, 0.079, 0.009)
      if (i === 0 || i === 10) m.round(c.rib, [x, -0.083, s * 0.29], [0.079, 0.153, 0.198])
    }
  }
  // Recessed pulls on the central lift plates, outside both door sweeps.
  for (const x of [6.77, 7.99, 9.37, 10.92, 12.12]) {
    m.round(c.trim, [x, sole + 0.004, 0], [0.573, 0.012, 0.525], 0.004)
    for (const s of signs) {
      m.box(c.board, [x, sole + 0.011, s * 0.125], [0.55, 0.008, 0.247])
      for (const z of [-0.221, 0.221]) m.post(c.iron, x + s * 0.243, sole + 0.014, z, 0.003, 0.008)
    }
    m.round(c.iron, [x, sole + 0.017, 0], [0.111, 0.006, 0.062])
    m.ring(c.tin, [x, sole + 0.021, 0], 0.023, 0.003)
  }
}

// Front plane on the aisle side. Short handles and recessed fields echo P14–16.
export function locker(
  m: Compartment,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  depth: number,
  n: number,
) {
  const s = Math.sign(z)
  m.round(c.trim, [x, y, z + (s * depth) / 2], [w, h, depth], 0.008)
  m.block(x, z + (s * depth) / 2, w, depth)
  for (let i = 0; i < n; i++) {
    const u = x - w / 2 + ((i + 0.5) * w) / n,
      b = w / n - 0.017
    m.round(c.oak, [u, y, z - s * 0.009], [b, h - 0.024, 0.022], 0.006)
    m.box(c.board, [u, y, z - s * 0.022], [b - 0.031, h - 0.058, 0.007])
    const front = face(m, [u, y - h * 0.142, z - s * 0.025], s > 0 ? 0 : Math.PI)
    front.pin(c.iron, 0, 0, 0, 0.009, 0.024, 20)
    front.pin(c.brass, 0, 0, 0.009, 0.029, 0.014, 12)
    m.box(c.linen, [u, y + h * 0.32, z - s * 0.026], [0.078, 0.019, 0.003])
    for (const t of signs)
      m.box(c.brass, [u + b * 0.46, y + t * h * 0.269, z - s * 0.022], [0.021, 0.046, 0.01])
  }
}

export function stool(m: Compartment, x: number, z: number) {
  m.block(x, z, 0.337, 0.337)
  m.post(c.casting, x, sole, z, 0.034, 0.134, 0.102)
  for (const t of signs)
    for (const s of signs)
      m.post(c.brass, x + t * 0.075, sole + 0.016, z + s * 0.075, 0.016, 0.01, 0.01, 6)
  m.post(c.iron, x, sole + 0.025, z, 0.384, 0.036)
  m.ring(c.tin, [x, sole + 0.127, z], 0.128, 0.009)
  m.axial(c.casting, [x, sole + 0.127, z], 0.009, 0.254)
  m.post(c.oak, x, sole + 0.381, z, 0.043, 0.16, 0.167, 36)
  m.post(c.leather, x, sole + 0.422, z, 0.042, 0.164, 0.156, 36)
  m.ring(c.trim, [x, sole + 0.445, z], 0.16, 0.005)
}

export function ledger(m: Compartment, x: number, y: number, z: number) {
  m.round(c.leather, [x, y + 0.009, z], [0.249, 0.018, 0.168], 0.006)
  for (const s of signs) {
    m.box(c.linen, [x + s * 0.06, y + 0.021, z], [0.118, 0.009, 0.154])
    for (let i = 0; i < 11; i++)
      m.box(
        i === 1 ? c.red : c.wool,
        [x + s * 0.06, y + 0.026, z - 0.061 + 0.012 * i],
        [0.095 - (i % 3) * 0.009, 0.001, 0.0016],
      )
  }
  m.axial(c.straw, [x + 0.033, y + 0.031, z + 0.049], 0.004, 0.154)
}

export function books(m: Compartment, x: number, y: number, z: number, count: number) {
  for (let i = 0; i < count; i++) {
    const u = x + 0.033 * i,
      h = 0.142 + 0.014 * (i % 4)
    m.round(
      [c.leather, c.sage, c.navy, c.red, c.wool][i % 5],
      [u, y + h / 2, z],
      [0.032, h, 0.114],
      0.004,
    )
    m.box(c.linen, [u, y + h, z], [0.025, 0.002, 0.105])
    for (const d of [0.026, 0.039, h - 0.022])
      m.box(c.brass, [u, y + d, z + 0.057], [0.028, 0.003, 0.002])
  }
}

// Gathered on rings. Develop the width along the pleats, not the chord
// between the end rings. Fixed zero crossings seat the header on the rail.
export function curtain(
  m: Compartment,
  x: number,
  z: number,
  w: number,
  rail: number,
  h: number,
  color: number,
  folds = 5,
) {
  const n = folds * 16,
    rows = h > 1 ? 32 : 16
  const cloth = new T.PlaneGeometry(1, 1, n, rows)
  const p = cloth.attributes.position
  const drops: T.Vector3[][] = [[], []]
  for (let j = 0; j <= rows; j++) {
    const v = j / rows,
      belly = Math.sin(v * Math.PI),
      edge: T.Vector3[] = []
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        a = u * folds * 2 * Math.PI
      const phase =
        a +
        0.31 * Math.sin(a * 0.5) +
        v * 0.86 * Math.cos(13 * u + x) +
        belly * 0.55 * Math.sin(9 * u)
      const depth = 0.033 + 0.002 * Math.cos(17 * u + x) + 0.002 * v
      const b = new T.Vector3(
        w * ((u - 0.5) * (1 - 0.15 * belly + 0.044 * v) + 0.038 * belly * Math.sin(6 * v + x)),
        rail - 0.021 - h * v - 0.006 * Math.sin(0.5 * a) ** 2 + v * 0.008 * Math.sin(15 * u + x),
        z + depth * Math.sin(phase) + 0.006 * belly * Math.cos(8 * u + v),
      )
      edge.push(b)
      p.setXYZ(j * (n + 1) + i, b.x, b.y, b.z)
    }
    drops[0].push(edge[0])
    drops[1].push(edge[n])
    if (j === 0 || j === rows)
      m.add(color, new T.TubeGeometry(new T.CatmullRomCurve3(edge), n, 0.0028, 5, false), [x, 0, 0])
  }
  cloth.computeVertexNormals()
  m.add(color, cloth, [x, 0, 0])
  for (const side of drops)
    m.add(color, new T.TubeGeometry(new T.CatmullRomCurve3(side), rows, 0.002, 5, false), [x, 0, 0])
  for (let i = 0; i <= folds; i++) {
    const u = x + w * (i / folds - 0.5)
    m.add(c.brass, new T.TorusGeometry(0.023, 0.0027, 6, 20).rotateY(Math.PI / 2), [
      u,
      rail - 0.006,
      z,
    ])
    m.round(color, [u, rail - 0.027, z], [0.011, 0.017, 0.006], 0.002)
  }
  m.block(x, z, w * 1.08, 0.09)
}
