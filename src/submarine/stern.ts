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

// Rounded tips and a thicker short after foil. The slim outboard
// bearing and wire guard follow the plan separately from each blade.
function plane(m: Parts, s: number, bow: boolean) {
  const x = bow ? boat.bowPlaneX : boat.sternPlaneX
  const y = bow ? -2.835 : -1.257
  const z = bow ? 0.73 : 0.436
  const reach = bow ? 2.435 : 2.28
  const outline = bow
    ? [
        [-1.684, 0.02],
        [0.06, 0.02],
        [0.06, 1.63],
        [-0.45, 1.59],
        [-1.37, 1.423],
        [-1.66, 1.356],
      ]
    : [
        [-0.807, 0],
        [0.367, 0],
        [0.367, 1.808],
        [-0.64, 1.76],
        [-0.796, 1.686],
      ]
  const foil = plate(outline, bow ? 0.104 : 0.156)
  m.add(p.trim, foil.rotateX((s * Math.PI) / 2), [x, y, z * s])
  const dx = bow ? 0.096 : 0.4
  const shaft: Point = [x + dx, y, (reach - 0.13) * s]
  m.rod(p.rail, [x + dx, y, s * z], shaft, 0.083, 0.062, 16)
  m.rod(p.trim, [x + dx, y, (reach - 0.295) * s], shaft, 0.106, 0.088, 20)
  const start = new T.Vector3(x + (bow ? 1.76 : 2.06), y, s * (bow ? 0.65 : 0.54))
  const corner = new T.Vector3(x + (bow ? 0.938 : 1.059), y, s * (reach - 0.071))
  const tip = new T.Vector3(...shaft)
  m.add(p.trim, new T.TubeGeometry(new T.CatmullRomCurve3([start, corner, tip]), 24, 0.047, 10))
  m.rod(
    p.trim,
    [x + dx + 0.025, y, z * s],
    [x + dx + 0.064, y, s * (reach - 0.195)],
    0.083,
    0.073,
    18,
  )
}
export function stern(m: Parts) {
  // Fairing tying the twin rudder bearings to the rising stern.
  m.add(
    p.trim,
    plate(
      [
        [-30.36, -3.37],
        [-28.35, -4.19],
        [-27.78, -4.19],
        [-25.52, -3.04],
        [-20.18, -3.23],
        [-20.18, -2.78],
        [-25.55, -2.02],
        [-27.98, -3.94],
        [-30.36, -3.21],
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
    const z = s * 0.87
    m.rod(p.trim, [-30.18, -0.56, 0], [-30.18, -1.45, z], 0.093)
    m.rod(p.trim, [-30.15, -3.298, 0], [-30.15, -3.298, z], 0.09)
    m.post(p.trim, -30.15, -3.31, z, 2.08, 0.093)
    m.add(
      p.trim,
      plate(
        [
          [-31.18, -1.42],
          [-30.22, -1.19],
          [-29.634, -1.305],
          [-29.98, -3.22],
          [-31.04, -3.22],
        ],
        0.167,
      ),
      [0, 0, z],
    )
    for (const y of [-3.31, -1.345]) m.post(p.rail, -30.15, y, z, 0.14, 0.124, 0.124, 20)
    plane(m, s, false)
    plane(m, s, true)
  }
}
