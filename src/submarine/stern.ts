import * as T from 'three'
import { shaft } from './propellers.ts'
import { boat } from '../config/dimensions.ts'
import { Parts, paint as p, type Point } from './parts.ts'
import { closedLoft } from './loft.ts'

// Cast arms widen at their landings. Project the long section axis fore/aft.
function arm(m: Parts, a: Point, b: Point, chord: number, r: number) {
  const start = new T.Vector3(...a), end = new T.Vector3(...b)
  const axis = end.clone().sub(start).normalize()
  const minor = axis.clone().cross(new T.Vector3(1, 0, 0)).normalize()
  const major = minor.clone().cross(axis)
  const rows = [[0, 1.36], [.09, 1.12], [.32, 1], [.78, .86], [.94, .94], [1, 1.13]]
  closedLoft(m, rows.map(([u, k]) =>
    Array.from({ length: 24 }, (_, j): Point => {
      const t = j * Math.PI / 12
      return start.clone().lerp(end, u).addScaledVector(major, k * chord * Math.cos(t))
        .addScaledVector(minor, k * r * Math.sin(t)).toArray()
    })), p.appendage)
}

function supports(m: Parts, s: number, bow: boolean) {
  const { x, y, root, tip } = bow ? boat.forePlane : boat.aftPlane
  const at = (u: number, z: number): Point => [x + u, y, z * s]
  m.rod(p.appendage, at(0, root - .53), at(0, root - .08), .208, .114, 28)
  m.rod(p.trim, at(0, root - .12), at(0, root - .022), .117, .102, 28)
  m.rod(p.rail, at(0, root - .04), at(0, root + .027), .057, .057, 24)
  m.rod(p.rail, at(0, tip - .025), at(0, tip + .085), .04, .04, 24)
  m.rod(p.appendage, at(0, tip + .021), at(0, tip + .14), .093, .072, 24)
  const bend = bow
    ? [[1.85, .53], [1.34, 1.47], [.85, 2.13], [.43, 2.346], [0, 2.405]]
    : [[1.98, .83], [1.68, 1.35], [1.27, 2.02], [1.13, 2.154], [.88, 2.172], [0, 2.172]]
  const curve = new T.CatmullRomCurve3(bend.map(([dx, z]) => new T.Vector3(...at(dx, z))))
  m.add(p.appendage, new T.TubeGeometry(curve, 36, bow ? .046 : .061, 14))
  // Stay from the outer bearing to the skin abaft the blade.
  if (bow) m.rod(p.trim, at(0, 2.448), [19.75, -2.34, 1.62 * s], .012)
}

function skeg(m: Parts) {
  const offsets = [
    [-30.28, -3.31, .044, .052], [-30.18, -3.31, .084, .122], [-29.93, -3.34, .076, .102],
    [-28.52, -4.044, .092, .093], [-28.28, -4.105, .096, .099], [-27.91, -4.107, .103, .105],
    [-27.73, -4.058, .116, .108], [-25.79, -2.92, .173, .117], [-25.46, -2.799, .222, .125],
    [-24.78, -2.688, .268, .128], [-23.04, -2.716, .269, .132], [-21.61, -2.91, .186, .127],
    [-20.26, -3.075, .138, .118],
  ]
  closedLoft(m, offsets.map(([x, y, h, w]) => Array.from({ length: 24 }, (_, j): Point => {
    const a = Math.PI * j / 12
    return [x, y + h * Math.cos(a), w * Math.sin(a)]
  })), p.appendage)
  arm(m, [-28.04, -4.09, 0], [-27.94, -1.39, 0], .184, .074)
}

function shaftSupport(m: Parts, s: number) {
  const { center, axis, root } = shaft(s)
  const along = (u: number): Point => center.clone().addScaledVector(axis, u).toArray()
  const bearing = along(.54)
  m.rod(p.appendage, root.toArray(), along(2.46), .312, .175, 32)
  m.rod(p.appendage, along(2.46), along(.72), .175, .119, 32)
  m.rod(p.rail, along(.81), along(.245), .099, .099, 32)
  m.rod(p.appendage, along(.326), along(.81), .17, .146, 32)
  m.rod(p.trim, along(.296), along(.36), .149, .174, 32)
  arm(m, [-27.18, -1.03, s * .72], bearing, .18, .068)
  arm(m, [-27.12, -1.42, s * .04], bearing, .154, .064)
}

export function stern(m: Parts) {
  skeg(m)
  for (const s of [-1, 1]) {
    shaftSupport(m, s)
    const { x, z, head, foot } = boat.rudder
    arm(m, [x, -.624, .394 * s], [x, head + .077, z * s], .164, .086)
    arm(m, [x, foot, 0], [x, foot, z * s], .12, .061)
    m.post(p.appendage, x, head - .012, z * s, .147, .119, .141, 28)
    m.post(p.appendage, x, foot - .057, z * s, .141, .11, .116, 28)
    m.post(p.rail, x, head - .065, z * s, .067, .065, .065, 24)
    m.post(p.rail, x, foot + .07, z * s, .075, .065, .065, 24)
    supports(m, s, true)
    supports(m, s, false)
  }
}
