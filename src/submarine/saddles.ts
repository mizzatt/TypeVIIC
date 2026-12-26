import * as T from 'three'
import { stations, section } from '../config/dimensions.ts'
import { Parts, paint as p, type Point } from './parts.ts'
import { strip } from './loft.ts'

// The plan defines the outer tangent. Frame 41/42 gives a full shoulder,
// frame 24 a lower crown. Roll the ends into the skin below the casing.
export function tankSection([x, w, , y, , r]: number[]) {
  const scale = Math.sqrt(Math.max(0, (w - r) / 0.7))
  const rz = 1.255 * scale
  const ry = 1.225 * scale
  const crown =
    y - 0.742 - 0.41 * (1 - scale) - 0.74 * T.MathUtils.smoothstep(Math.abs(x), 12, 16.24)
  return { rz, ry, z: w - rz - (scale === 0 ? 0.74 : 0), cy: crown - ry }
}

export function tankProfile(st: number[], s: number): Point[] {
  const { cy, z, ry, rz } = tankSection(st)
  return Array.from({ length: 57 }, (_, i) => {
    const a = (i * Math.PI) / 28
    return [st[0], cy + ry * Math.cos(a), s * (z + rz * Math.sin(a))]
  })
}

export function saddles(m: Parts) {
  const spans = stations.filter(([x]) => x >= -16.25 && x <= 16.24)
  for (const s of [-1, 1]) {
    const rows = spans.map((st) => tankProfile(st, s))
    strip(m, s > 0 ? rows : [...rows].reverse(), p.hull)
    // Generic 55x-series observations, not proven manholes on this boat.
    // Drape the thin plate and seam over the actual triangulated crown.
    for (const [i, x] of [-10.4, -5.65, -0.7, 4.1, 9.35].entries()) {
      const at = (u: number, t: number, h: number): Point => {
        const hi = spans.findIndex((row) => row[0] >= u)
        const left = spans[hi - 1],
          right = spans[hi]
        const a = (t * 28) / Math.PI,
          j = Math.floor(a)
        const pos = (row: number[]) => {
          const line = rows[spans.indexOf(row)]
          return new T.Vector3(...line[j]).lerp(new T.Vector3(...line[j + 1]), a - j)
        }
        const v = pos(left).lerp(pos(right), (u - left[0]) / (right[0] - left[0]))
        return [u, v.y + h, v.z]
      }
      const { rz, z } = tankSection(section(x))
      const t = Math.asin(Math.max(0.22, (section(x)[2] + 0.296 - z) / rz))
      const circle = Array.from({ length: 33 }, (_, j) => {
        const a = (j * Math.PI) / 16
        return [x + Math.cos(a) * (i % 2 ? 0.225 : 0.182), t + (Math.sin(a) * 0.15) / rz]
      })
      strip(
        m,
        circle.map(([u, a]) => [at(u, a, -0.008), at(u, a, 0.013), at(x, t, 0.014)]),
        p.trim,
      )
      strip(
        m,
        circle.map(([u, a]) => [at(x + (u - x) * 0.93, t + (a - t) * 0.93, 0.018), at(x, t, 0.02)]),
        p.steel,
      )
    }
  }
}
