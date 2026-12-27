import * as T from 'three'
import { stations } from '../config/dimensions.ts'
import { Parts, paint as p, type Point } from './parts.ts'
import { profile } from './hull.ts'
import { strip } from './loft.ts'

// Sink only the weld margins into the underlying frame.
function landing(row: Point[], y: number) {
  const i = row.findIndex((v) => v[1] <= y)
  const [, h, w] = row[i - 1],
    [, b, z] = row[i]
  return w + ((z - w) * (y - h)) / (b - h) - 0.009
}

// Open transverse sections through crown, beam tangent and lower landing.
// Visual fit to D.Spt. 24, 41/42 and 55. Both landings run into the body.
export function tankProfile(st: number[], s: number): Point[] {
  const [x, w, , deck, , r, cy] = st
  if (x < -16.25 || x > 16.24) return []
  const body = profile(st, 1)
  const full = T.MathUtils.smoothstep(w - r, 0, 0.7)
  const run = T.MathUtils.clamp((w - r) / 0.39, 0, 1)
  const height = run * (2 - run)
  const crown = cy + height * (deck - 0.91 + 0.17 * full - cy)
  const belt = cy + height * (1.09 - 0.12 * full)
  const foot = cy - height * 0.075 * full
  const a = landing(body, crown - 0.025 * full),
    b = landing(body, foot)
  const beam = Math.max(a, b, w - 0.017 * (1 - height) ** 4)
  const upper = new T.CubicBezierCurve(
    new T.Vector2(a, crown - 0.025 * full),
    new T.Vector2(a + (beam - a) * 0.57, crown + 0.075 * full),
    new T.Vector2(beam, belt + (crown - belt) * 0.61),
    new T.Vector2(beam, belt),
  )
  const lower = new T.CubicBezierCurve(
    new T.Vector2(beam, belt),
    new T.Vector2(beam, belt - (belt - foot) * 0.49),
    new T.Vector2(
      b + (beam - b) * (0.5 - 0.23 * full),
      foot + (belt - foot) * (0.32 - 0.28 * full),
    ),
    new T.Vector2(b, foot),
  )
  return [...upper.getPoints(18), ...lower.getPoints(18).slice(1)].map(
    ({ x: z, y }): Point => [x, y, s * z],
  )
}

// Comparative H21 layout between the after marker and gun. X, estimated
// radius along the boat and radius over the crown.
export const saddleCovers = [
  [-5.5, 0.179, 0.236],
  [-3, 0.182, 0.182],
  [0.62, 0.182, 0.182],
  [2.18, 0.179, 0.236],
  [4.23, 0.179, 0.236],
]

function covers(m: Parts, rows: Point[][]) {
  // Interpolate on the same triangle diagonal used by strip().
  function at(x: number, j: number, h: number): Point {
    const i = rows.findIndex((row) => row[0][0] >= x)
    const a = rows[i - 1],
      b = rows[i],
      k = Math.floor(j)
    const u = (x - a[0][0]) / (b[0][0] - a[0][0]),
      v = j - k
    const point = new T.Vector3(...a[k + 1])
      .multiplyScalar(Math.min(v, 1 - u))
      .addScaledVector(new T.Vector3(...b[k]), Math.min(u, 1 - v))
      .addScaledVector(new T.Vector3(...(u + v < 1 ? a[k] : b[k + 1])), Math.abs(1 - u - v))
    return [x, point.y + h, point.z]
  }
  for (const [x, rx, rz] of saddleCovers) {
    const j = 3.8
    const pitch = new T.Vector3(...at(x, j + 0.5, 0)).distanceTo(
      new T.Vector3(...at(x, j - 0.5, 0)),
    )
    const rim = Array.from({ length: 41 }, (_, i) => {
      const a = (Math.PI * i) / 20
      return [
        [1, -0.012],
        [1, 0.006],
        [0.935, 0.011],
        [0.905, 0.012],
        [0.6, 0.012],
        [0.3, 0.012],
        [0, 0.012],
      ].map(([scale, h]) =>
        at(x + rx * scale * Math.cos(a), j + (rz * scale * Math.sin(a)) / pitch, h),
      )
    })
    strip(
      m,
      rim.map((line) => line.slice(0, 3)),
      p.trim,
    )
    strip(
      m,
      rim.map((line) => line.slice(2)),
      p.hull,
    )
  }
}

export function saddles(m: Parts) {
  for (const s of [-1, 1]) {
    const rows = stations.map((st) => tankProfile(st, s)).filter((row) => row.length)
    strip(m, s > 0 ? rows : rows.map((row) => [...row].reverse()), p.hull)
    covers(m, rows)
  }
}
