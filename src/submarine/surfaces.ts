import * as T from 'three'
import { boat } from '../config/dimensions.ts'
import { Parts, paint, type Point } from './parts.ts'
import { closedLoft } from './loft.ts'

// Span ordinate, trailing and leading X from the stock, section half-thickness.
// The cutbacks at the roots leave room for the forefoot and counter.
type Ring = [number, number, number, number]
const fore: Ring[] = [
  [boat.forePlane.root, -0.16, 0.54, 0.061],
  [1.22, -0.36, 0.67, 0.08],
  [1.31, -0.85, 0.73, 0.091],
  [1.46, -1.68, 0.715, 0.09],
  [1.51, -1.78, 0.7, 0.089],
  [1.57, -1.81, 0.685, 0.087],
  [1.9, -1.81, 0.56, 0.081],
  [2.02, -1.78, 0.49, 0.078],
  [2.08, -1.7, 0.44, 0.077],
  [2.22, -0.84, 0.303, 0.071],
  [2.29, -0.38, 0.174, 0.059],
  [boat.forePlane.tip, -0.161, 0.087, 0.043],
]
const aft: Ring[] = [
  [boat.aftPlane.root, -0.719, 0.035, 0.079],
  [0.8, -0.795, 0.14, 0.107],
  [0.91, -0.83, 0.35, 0.121],
  [0.97, -0.83, 0.39, 0.125],
  [1.85, -0.83, 0.39, 0.113],
  [2, -0.816, 0.38, 0.103],
  [2.06, -0.79, 0.348, 0.088],
  [boat.aftPlane.tip, -0.74, 0.285, 0.058],
]
const vertical: Ring[] = [
  [-3.185, -0.83, 0.072, 0.055],
  [-3.167, -0.88, 0.12, 0.082],
  [-3.11, -0.914, 0.18, 0.104],
  [-3.02, -0.927, 0.226, 0.11],
  [-1.53, -1.097, 0.497, 0.125],
  [-1.439, -1.091, 0.487, 0.12],
  [-1.39, -1.04, 0.452, 0.113],
  [-1.28, -0.568, 0.384, 0.105],
  [-1.218, -0.238, 0.21, 0.084],
  [-1.2, -0.13, 0.118, 0.054],
]

function blade(name: string, rings: Ring[], pivot: Point, side: number) {
  const m = new Parts()
  const rows = rings.map(([span, back, front, r]) =>
    Array.from({ length: 48 }, (_, j): Point => {
      const t = (j * Math.PI) / 24
      const x = T.MathUtils.lerp(back, front, 0.5 + 0.5 * Math.cos(t))
      // Full nose, finer rounded trailing edge.
      const v = r * Math.sin(t) * (0.96 + 0.29 * Math.cos(t))
      return rings === vertical ? [x, span, -v] : [x, v, side * span]
    }),
  )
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
  const forward = sides.map((s) => blade('forward plane', fore, [f.x, f.y, 0], s))
  const aftPair = sides.map((s) => blade('aft plane', aft, [a.x, a.y, 0], s))
  const rudders = sides.map((s) => blade('rudder', vertical, [r.x, 0, r.z * s], s))
  const cue = (value: number) => T.MathUtils.degToRad(T.MathUtils.clamp(value, -1, 1))
  return {
    forward,
    aft: aftPair,
    rudders,
    // Absolute visual cues. Straight running leaves the rudders neutral.
    pose(trim: number, turn = 0) {
      for (const m of forward) m.rotation.z = -8 * cue(trim)
      for (const m of aftPair) m.rotation.z = 7 * cue(trim)
      for (const m of rudders) m.rotation.y = 10 * cue(turn)
    },
  }
}
