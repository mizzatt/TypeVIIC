import * as T from 'three'
import { boat, section } from '../config/dimensions.ts'
import { Parts, paint as p, type Point } from './parts.ts'

function aerial(m: Parts, a: Point, b: Point, first: number) {
  const start = new T.Vector3(...a),
    end = new T.Vector3(...b)
  const length = start.distanceTo(end)
  const point = (distance: number) => {
    const t = distance / length
    const v = start.clone().lerp(end, t)
    // Give the shorter after runs less sag to clear the basket.
    v.y -= (end.x < 0 ? 0.22 : 0.38) * t * (1 - t)
    return v
  }
  // Break the wire at each porcelain body. Orient both ends to the same
  // sampled chord, including the sag near the basket.
  const { radius: r, length: l } = boat.insulator
  let last = 0
  function wire(to: number) {
    const n = Math.ceil((to - last) / 1.25)
    for (let i = 0; i < n; i++) {
      const at = (k: number) => point(T.MathUtils.lerp(last, to, k / n)).toArray()
      m.rod(p.trim, at(i), at(i + 1), 0.011)
    }
    last = to
  }
  for (const d of [first, length - 1.88]) {
    for (let i = 0; i < 3; i++) {
      const u = d + i * 0.38
      wire(u)
      const v = point(u),
        w = point(u + l)
      const shape = new T.LatheGeometry(
        [
          [0, 0.021],
          [0.1, 0.021],
          [0.16, 0.032],
          [0.26, 0.044],
          [0.44, r],
          [0.56, r],
          [0.74, 0.044],
          [0.84, 0.032],
          [0.9, 0.021],
          [1, 0.021],
        ].map(([t, r]) => new T.Vector2(r, t * v.distanceTo(w))),
        14,
      )
      shape.applyQuaternion(
        new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), w.clone().sub(v).normalize()),
      )
      m.add(p.porcelain, shape, v.toArray())
      m.rod(p.rail, v.toArray(), w.toArray(), 0.022)
      last = u + l
    }
  }
  wire(length)
}

export function aerials(m: Parts) {
  const { top, front } = boat.bridge
  const { screenX, screenZ } = boat.access
  for (const s of [-1, 1]) {
    const aft: Point = [-25.05, section(-25.05)[3] + 0.86, s * 0.51]
    const cleat: Point = [screenX, top + 0.112, s * screenZ * 1.025]
    for (const [x, z] of [
      [-25.52, 0.51],
      [-24.58, 0.51],
      [-25.05, 0.857],
    ]) {
      const y = section(x)[3]
      m.post(p.trim, x, y - 0.012, s * z, 0.033, 0.048)
      m.rod(p.rail, [x, y, s * z], aft, 0.026)
    }
    m.rod(p.rail, [screenX, top - 0.09, s * screenZ], cleat, 0.038)
    aerial(m, cleat, aft, 4.02)
  }
  // Keep the lead low without the cutter frame shown on the design sheet.
  const x = 32.14,
    base = section(x)[3]
  const stem: Point = [x, base + 0.16, 0]
  m.post(p.trim, x, base - 0.016, 0, 0.044, 0.099, 0.08)
  m.post(p.rail, x, base + 0.023, 0, 0.108, 0.067, 0.037)
  m.add(p.trim, new T.TorusGeometry(0.039, 0.014, 8, 24), stem)
  m.rod(p.rail, [x, stem[1], -0.039], [x, stem[1], 0.039], 0.019)
  const lug: Point = [front + boat.screen.windReach, top + 0.046, 0]
  m.rod(p.rail, [front + 0.053, top - 0.1, 0], lug, 0.036)
  aerial(m, lug, stem, 1.12)
}
