import * as T from 'three'
import { shaft } from './propellers.ts'
import { boat } from '../config/dimensions.ts'
import { Parts, paint as p, type Point } from './parts.ts'

// Small, bevelled plate in the XY plane. Keep the result indexed for batching.
function plate(outline: number[][], thickness: number) {
  const shape = new T.Shape(outline.map(([x, y]) => new T.Vector2(x, y)))
  const g = new T.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelSize: 0.022,
    bevelThickness: 0.018,
    bevelSegments: 2,
  })
  g.translate(0, 0, -thickness / 2)
  g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i))
  return g
}

function plane(m: Parts, origin: Point, s: number, reach: number) {
  const foil = plate(
    [
      [-0.93, 0],
      [0.95, 0],
      [0.88, reach - 0.43],
      [0.66, reach - 0.12],
      [0.33, reach],
      [-0.78, reach - 0.12],
    ],
    0.092,
  )
  m.add(p.trim, foil.rotateX((s * Math.PI) / 2), origin)
  const [x, y, z] = origin
  m.rod(p.rail, [x + 0.91, y, z], [x + 0.91, y, z + s * (reach - 0.4)], 0.067)
  m.rod(p.rail, [x + 1.93, y, z], [x + 0.91, y, z + s * (reach - 0.4)], 0.047)
}

export function stern(m: Parts) {
  // Fairing tying the twin rudder bearings to the rising stern.
  m.add(
    p.trim,
    plate(
      [
        [-30.36, -3.28],
        [-28.35, -3.94],
        [-27.78, -3.94],
        [-25.52, -2.77],
        [-21, -2.77],
        [-21, -2.38],
        [-25.55, -2.18],
        [-27.98, -3.69],
        [-30.36, -3.14],
      ],
      0.17,
    ),
  )
  for (const s of [-1, 1]) {
    const { center, axis, root } = shaft(s)
    const bearing = center.clone().addScaledVector(axis, 0.52).toArray()
    m.rod(p.trim, root.toArray(), center.toArray(), 0.26, 0.106, 24)
    m.rod(p.trim, [boat.propellerX + 0.67, -0.85, s * 0.47], bearing, 0.095)
    m.rod(p.trim, [boat.propellerX + 0.7, -1.7, 0], bearing, 0.083)
    m.rod(
      p.rail,
      center.clone().addScaledVector(axis, 0.34).toArray(),
      center.clone().addScaledVector(axis, 0.68).toArray(),
      0.145,
      0.152,
      24,
    )
    const z = s * 0.93
    m.rod(p.trim, [-30.18, -0.56, 0], [-30.18, -1.45, z], 0.093)
    m.rod(p.trim, [-30.15, -3.22, 0], [-30.15, -3.22, z], 0.09)
    m.post(p.trim, -30.15, -3.23, z, 1.94, 0.093)
    m.add(
      p.trim,
      plate(
        [
          [-31.22, -1.65],
          [-30.22, -1.38],
          [-29.75, -1.49],
          [-29.98, -3.24],
          [-30.98, -3.24],
        ],
        0.11,
      ),
      [0, 0, z],
    )
    plane(m, [boat.sternPlaneX, -1.42, s * 0.42], s, 1.85)
    plane(m, [boat.bowPlaneX, -1.37, s * 0.88], s, 1.48)
  }
}
