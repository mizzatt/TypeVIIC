import * as T from 'three'
import { shaft } from './propellers.ts'
import { boat } from '../config/dimensions.ts'
import { Parts, paint as p, type Point } from './parts.ts'
import { closedLoft } from './loft.ts'

// Cast arms widen at their landings. Project the long section axis fore/aft.
function arm(m: Parts, a: Point, b: Point, chord: number, r: number) {
  const start = new T.Vector3(...a),
    end = new T.Vector3(...b)
  const axis = end.clone().sub(start).normalize()
  const minor = axis
    .clone()
    .cross(new T.Vector3(1, 0, 0))
    .normalize()
  const major = minor.clone().cross(axis)
  const rows = [
    [0, 1.36],
    [0.09, 1.12],
    [0.32, 1],
    [0.78, 0.86],
    [0.94, 0.94],
    [1, 1.13],
  ]
  closedLoft(
    m,
    rows.map(([u, k]) =>
      Array.from({ length: 24 }, (_, j): Point => {
        const t = (j * Math.PI) / 12
        return start
          .clone()
          .lerp(end, u)
          .addScaledVector(major, k * chord * Math.cos(t))
          .addScaledVector(minor, k * r * Math.sin(t))
          .toArray()
      }),
    ),
    p.appendage,
  )
}

function supports(m: Parts, s: number, bow: boolean) {
  const { x, y, root, tip } = bow ? boat.forePlane : boat.aftPlane
  const at = (u: number, z: number): Point => [x + u, y, z * s]
  m.rod(p.appendage, at(0, root - 0.53), at(0, root - 0.08), 0.208, 0.114, 28)
  m.rod(p.trim, at(0, root - 0.12), at(0, root - 0.022), 0.117, 0.102, 28)
  m.rod(p.rail, at(0, root - 0.04), at(0, root + 0.027), 0.057, 0.057, 24)
  m.rod(p.rail, at(0, tip - 0.025), at(0, tip + 0.085), 0.04, 0.04, 24)
  m.rod(p.appendage, at(0, tip + 0.021), at(0, tip + 0.14), 0.093, 0.072, 24)
  const bend = bow
    ? [
        [1.85, 0.53],
        [1.34, 1.47],
        [0.85, 2.13],
        [0.43, 2.346],
        [0, 2.405],
      ]
    : [
        [1.98, 0.83],
        [1.68, 1.35],
        [1.27, 2.02],
        [1.13, 2.154],
        [0.88, 2.172],
        [0, 2.172],
      ]
  const curve = new T.CatmullRomCurve3(bend.map(([dx, z]) => new T.Vector3(...at(dx, z))))
  m.add(p.appendage, new T.TubeGeometry(curve, 36, bow ? 0.046 : 0.061, 14))
  // Stay from the outer bearing to the skin abaft the blade.
  if (bow) m.rod(p.trim, at(0, 2.448), [19.75, -2.34, 1.62 * s], 0.012)
}

function skeg(m: Parts) {
  const offsets = [
    [-30.28, -3.31, 0.044, 0.052],
    [-30.18, -3.31, 0.084, 0.122],
    [-29.93, -3.34, 0.076, 0.102],
    [-28.52, -4.044, 0.092, 0.093],
    [-28.28, -4.105, 0.096, 0.099],
    [-27.91, -4.107, 0.103, 0.105],
    [-27.73, -4.058, 0.116, 0.108],
    [-25.79, -2.92, 0.173, 0.117],
    [-25.46, -2.799, 0.222, 0.125],
    [-24.78, -2.688, 0.268, 0.128],
    [-23.04, -2.716, 0.269, 0.132],
    [-21.61, -2.91, 0.186, 0.127],
    [-20.26, -3.075, 0.138, 0.118],
  ]
  closedLoft(
    m,
    offsets.map(([x, y, h, w]) =>
      Array.from({ length: 24 }, (_, j): Point => {
        const a = (Math.PI * j) / 12
        return [x, y + h * Math.cos(a), w * Math.sin(a)]
      }),
    ),
    p.appendage,
  )
  arm(m, [-28.04, -4.09, 0], [-27.94, -1.39, 0], 0.184, 0.074)
}

function shaftSupport(m: Parts, s: number) {
  const { center, axis, root } = shaft(s)
  const along = (u: number): Point => center.clone().addScaledVector(axis, u).toArray()
  const bearing = along(0.54)
  m.rod(p.appendage, root.toArray(), along(2.46), 0.312, 0.175, 32)
  m.rod(p.appendage, along(2.46), along(0.72), 0.175, 0.119, 32)
  m.rod(p.rail, along(0.81), along(0.245), 0.099, 0.099, 32)
  m.rod(p.appendage, along(0.326), along(0.81), 0.17, 0.146, 32)
  m.rod(p.trim, along(0.296), along(0.36), 0.149, 0.174, 32)
  arm(m, [-27.18, -1.03, s * 0.72], bearing, 0.18, 0.068)
  arm(m, [-27.12, -1.42, s * 0.04], bearing, 0.154, 0.064)
}

export function stern(m: Parts) {
  skeg(m)
  for (const s of [-1, 1]) {
    shaftSupport(m, s)
    const { x, z, head, foot } = boat.rudder
    arm(m, [x, -0.624, 0.394 * s], [x, head + 0.077, z * s], 0.164, 0.086)
    arm(m, [x, foot, 0], [x, foot, z * s], 0.12, 0.061)
    m.post(p.appendage, x, head - 0.012, z * s, 0.147, 0.119, 0.141, 28)
    m.post(p.appendage, x, foot - 0.057, z * s, 0.141, 0.11, 0.116, 28)
    m.post(p.rail, x, head - 0.065, z * s, 0.067, 0.065, 0.065, 24)
    m.post(p.rail, x, foot + 0.07, z * s, 0.075, 0.065, 0.065, 24)
    supports(m, s, true)
    supports(m, s, false)
  }
}
