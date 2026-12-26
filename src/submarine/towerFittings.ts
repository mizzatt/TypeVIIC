import * as T from 'three'
import { boat, section } from '../config/dimensions.ts'
import { strip } from './loft.ts'
import { Parts, paint as p, type Point } from './parts.ts'

// Rounded, descending cover running into the fairwater. Photo 158 is
// the principal silhouette reference. No detached binnacle or circular cap.
export function compassFairing(m: Parts) {
  const stations = boat.compass
  const arch = (x: number, w: number, h: number, t: number): Point => [
    x,
    section(x)[3] - 0.024 + h * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(t), 3))),
    t * w,
  ]
  const rows = stations.map(([x, w, h]) =>
    Array.from({ length: 41 }, (_, i) => arch(x, w, h, Math.sin(((i - 20) * Math.PI) / 40))),
  )
  strip(m, rows, p.bridge)
  // Two small dark openings on the starboard shoulder. Shallow backing,
  // following the same crown profile as the cover.
  for (const x of [4.68, 4.87]) {
    const slit = (u: number, t: number): Point => {
      const i = stations.findIndex((row) => row[0] >= u)
      const [a, w, h] = stations[i - 1],
        [b, v, k] = stations[i]
      const f = (u - a) / (b - a)
      const pt = arch(u, T.MathUtils.lerp(w, v, f), T.MathUtils.lerp(h, k, f), t)
      pt[2] += 0.005
      return pt
    }
    strip(
      m,
      [0.76, 0.815, 0.862, 0.9, 0.926].map((t) => [slit(x - 0.038, t), slit(x + 0.038, t)]),
      p.hole,
    )
  }
}

// The early mesh screen rolls over the aft end of the intake trunk.
// The group attribution and the contour are provisional (audit, §4).
export function sideFittings(m: Parts, s: number) {
  const { screenX: x, screenZ: z } = boat.access
  const top = boat.bridge.top
  const grille = (u: number, t: number, offset = 0): Point => {
    const a = (t * Math.PI) / 2
    return [
      x + 0.26 - (0.273 + offset) * Math.cos(a),
      top - 0.26 + (0.265 + offset) * Math.sin(a),
      s * (z - 0.074 + 0.098 * u + 0.065 * t),
    ]
  }
  const steps = Array.from({ length: 11 }, (_, i) => i / 10)
  strip(
    m,
    steps.map((t) => [grille(0, t), grille(1, t)]),
    p.trim,
  )
  for (const t of steps) m.rod(p.steel, grille(0, t, 0.004), grille(1, t, 0.004), 0.005)
  for (const u of [0, 1 / 3, 2 / 3, 1]) {
    for (let i = 0; i < 10; i++)
      m.rod(
        p.steel,
        grille(u, i / 10, 0.005),
        grille(u, (i + 1) / 10, 0.005),
        u === 0 || u === 1 ? 0.012 : 0.004,
      )
  }
  // Forward sight line between the sill and hood of the side lamp.
  const h = boat.bridge.platform + 0.27
  const body = (dx: number, y: number, dz: number): Point => [1.15 + dx, h + y, s * dz]
  for (const y of [0, 0.194]) {
    const lip = [
      [0, 0.965, 1.16],
      [0.085, 0.978, 1.204],
      [0.22, 0.988, 1.202],
      [0.47, 1.044, 1.118],
    ]
    strip(
      m,
      lip.map(([dx, w, d]) => [
        body(dx, y, w),
        body(dx, y, d),
        body(dx, y + 0.023, d),
        body(dx, y + 0.023, w),
      ]),
      p.bridge,
    )
  }
  m.post(p.trim, 1.24, h + 0.02, 1.105 * s, 0.175, 0.083, 0.083, 24)
  for (const y of [h + 0.041, h + 0.173]) m.ring(p.rail, [1.24, y, s * 1.105], 0.084, 0.008)
}

export function forwardInlet(m: Parts) {
  // The offset dark feature in the face is the aerial lead-in. Its
  // appearance in the later Graph close-up is used only for contour.
  const { front, platform, top } = boat.bridge
  const x = front - 0.046,
    y = platform + 0.42,
    z = 0.214
  const axis = new T.Vector3(0.9, 0, 0.436).normalize()
  const center = new T.Vector3(x, y, z)
  const along = (d: number) => center.clone().addScaledVector(axis, d).toArray()
  const ring = [
    [0.163, -0.048],
    [0.158, 0.022],
    [0.147, 0.026],
    [0.092, 0.008],
    [0, 0.007],
  ]
  const dish = new T.LatheGeometry(
    ring.map(([r, d]) => new T.Vector2(r, d)),
    40,
  )
  dish.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), axis))
  m.add(p.trim, dish, center.toArray())
  m.rod(p.machined, along(0.006), along(0.117), 0.06, 0.035, 20)
  const path = new T.CatmullRomCurve3([
    new T.Vector3(...along(0.11)),
    new T.Vector3(front + 0.24, y + 0.092, 0.194),
    new T.Vector3(front + 0.48, top - 0.09, 0.055),
    new T.Vector3(front + 0.67, top - 0.007, 0),
  ])
  m.add(p.trim, new T.TubeGeometry(path, 18, 0.009, 6))
}
