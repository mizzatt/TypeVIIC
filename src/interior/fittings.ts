import * as T from 'three'
import { c, Compartment } from './Compartment.ts'
import type { Point } from '../submarine/parts.ts'

// Local front is -Z. Turn the whole fitting to suit its mounting face.
export function face(m: Compartment, at: Point, angle = 0) {
  const pos = (u: number, v: number, d: number): Point => [
    at[0] + u * Math.cos(angle) - d * Math.sin(angle),
    at[1] + v,
    at[2] - u * Math.sin(angle) - d * Math.cos(angle),
  ]
  function pin(color: number, x: number, y: number, start: number, end: number, r: number, n = 10) {
    m.rod(color, pos(x, y, start), pos(x, y, end), r, r, n)
  }
  function rim(color: number, d: number, r: number, t: number) {
    m.add(color, new T.TorusGeometry(r, t, 6, 32).rotateY(angle), pos(0, 0, d))
  }
  function dial(r: number, brass = false) {
    pin(c.black, 0, 0, -0.008, 0.41 * r, r, 32)
    rim(brass ? c.brass : c.nickel, 0.392 * r, 0.911 * r, 0.061 * r)
    pin(c.face, 0, 0, 0.39 * r, 0.42 * r, 0.823 * r, 32)
    for (let i = -12; i <= 12; i++) {
      const a = i * 0.199,
        h = i % 3 ? 0.66 : 0.54
      const mid = (r * (h + 0.754)) / 2
      m.add(
        i === 10 ? c.red : c.iron,
        new T.PlaneGeometry(r * (i % 3 ? 0.022 : 0.044), r * (0.754 - h))
          .rotateZ(-a)
          .rotateY(angle),
        pos(mid * Math.sin(a), mid * Math.cos(a), 0.426 * r),
      )
    }
    const a = 1.58 * Math.sin(at[0] * 17 + at[1] * 5 + at[2])
    m.rod(
      c.black,
      pos(-r * 0.19 * Math.sin(a), -r * 0.19 * Math.cos(a), r * 0.44),
      pos(r * 0.63 * Math.sin(a), r * 0.63 * Math.cos(a), r * 0.44),
      0.024 * r,
    )
    pin(c.brass, 0, 0, 0.427 * r, 0.47 * r, 0.084 * r)
    m.box(c.iron, pos(0, -r * 0.286, r * 0.424), [r * 0.39, 0.043 * r, 0.002], angle)
  }
  function wheel(r: number, depth: number, color = c.iron) {
    pin(c.nickel, 0, 0, -0.012, depth, 0.125 * r)
    rim(color, depth, r, 0.086 * r)
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 0.4
      m.rod(
        color,
        pos(0, 0, depth - 0.024),
        pos(r * Math.sin(a), r * Math.cos(a), depth),
        0.054 * r,
      )
    }
    pin(color, 0, 0, depth - 0.035, depth + 0.019, 0.204 * r)
    pin(c.brass, 0, 0, depth + 0.018, depth + 0.029, 0.105 * r, 6)
  }
  return { dial, wheel, pin, rim, pos }
}
export function run(m: Compartment, col: number, r: number, ...points: Point[]) {
  const path = new T.CurvePath<T.Vector3>()
  const ps = points.map((p) => new T.Vector3(...p))
  let start = ps[0]
  for (let i = 1; i < ps.length - 1; i++) {
    const a = ps[i],
      b = ps[i + 1],
      bend = Math.min(r * 2.8, a.distanceTo(start) * 0.46, a.distanceTo(b) * 0.46)
    const enter = a.clone().lerp(start, bend / a.distanceTo(start)),
      leave = a.clone().lerp(b, bend / a.distanceTo(b))
    path.add(new T.LineCurve3(start, enter))
    path.add(new T.QuadraticBezierCurve3(enter, a, leave))
    start = leave
  }
  path.add(new T.LineCurve3(start, ps[ps.length - 1]))
  m.add(col, new T.TubeGeometry(path, Math.max(14, Math.ceil(path.getLength() / 0.039)), r, 8))
}

export function handle(m: Compartment, x: number, y: number, z: number, s: number, width = 0.13) {
  run(
    m,
    c.nickel,
    0.009,
    [x - width / 2, y, z],
    [x - width / 2, y, z + s * 0.044],
    [x + width / 2, y, z + s * 0.044],
    [x + width / 2, y, z],
  )
  for (const u of [-1, 1])
    m.rod(c.brass, [x + (u * width) / 2, y, z], [x + (u * width) / 2, y, z + s * 0.01], 0.018)
}
