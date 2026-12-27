import * as T from 'three'
import { boat } from '../config/dimensions.ts'
import { Parts, paint, type Point } from './parts.ts'
import { closedLoft } from './loft.ts'

// Span ordinate, trailing and leading X from the stock, section half-thickness.
// The cutbacks at the roots leave room for the forefoot and counter.
type Ring = [number, number, number, number]
const fore: Ring[] = [
  [boat.forePlane.root, -.16, .54, .061], [1.22, -.36, .67, .08],
  [1.31, -.85, .73, .091], [1.46, -1.68, .715, .09], [1.51, -1.78, .70, .089],
  [1.57, -1.81, .685, .087], [1.9, -1.81, .56, .081], [2.02, -1.78, .49, .078],
  [2.08, -1.70, .44, .077], [2.22, -.84, .303, .071], [2.29, -.38, .174, .059],
  [boat.forePlane.tip, -.161, .087, .043],
]
const aft: Ring[] = [
  [boat.aftPlane.root, -.719, .035, .079], [.8, -.795, .14, .107], [.91, -.83, .35, .121],
  [.97, -.83, .39, .125], [1.85, -.83, .39, .113], [2, -.816, .38, .103],
  [2.06, -.79, .348, .088], [boat.aftPlane.tip, -.74, .285, .058],
]
const vertical: Ring[] = [
  [-3.185, -.83, .072, .055], [-3.167, -.88, .12, .082], [-3.11, -.914, .18, .104],
  [-3.02, -.927, .226, .11], [-1.53, -1.097, .497, .125], [-1.439, -1.091, .487, .12],
  [-1.39, -1.04, .452, .113], [-1.28, -.568, .384, .105], [-1.218, -.238, .21, .084],
  [-1.20, -.13, .118, .054],
]

function blade(name: string, rings: Ring[], pivot: Point, side: number) {
  const m = new Parts()
  const rows = rings.map(([span, back, front, r]) =>
    Array.from({ length: 48 }, (_, j): Point => {
      const t = j * Math.PI / 24
      const x = T.MathUtils.lerp(back, front, .5 + .5 * Math.cos(t))
      // Full nose, finer rounded trailing edge.
      const v = r * Math.sin(t) * (.96 + .29 * Math.cos(t))
      return rings === vertical ? [x, span, -v] : [x, v, side * span]
    }))
  if (side < 0 && rings !== vertical) rows.reverse()
  closedLoft(m, rows, paint.appendage)
  const mesh = m.finish().children[0] as T.Mesh
  mesh.name = (side < 0 ? 'Port ' : 'Starboard ') + name
  mesh.position.set(...pivot)
  return mesh
}

export function createSurfaces() {
  const sides = [-1, 1]
  const { forePlane: f, aftPlane: a, rudder: r } = boat
  const forward = sides.map(s => blade('forward plane', fore, [f.x, f.y, 0], s))
  const aftPair = sides.map(s => blade('aft plane', aft, [a.x, a.y, 0], s))
  const rudders = sides.map(s => blade('rudder', vertical, [r.x, 0, r.z * s], s))
  const cue = (value: number) => T.MathUtils.degToRad(T.MathUtils.clamp(value, -1, 1))
  return {
    forward, aft: aftPair, rudders,
    // Absolute visual cues. Straight running leaves the rudders neutral.
    pose(trim: number, turn = 0) {
      for (const m of forward) m.rotation.z = -8 * cue(trim)
      for (const m of aftPair) m.rotation.z = 7 * cue(trim)
      for (const m of rudders) m.rotation.y = 10 * cue(turn)
    },
  }
}
