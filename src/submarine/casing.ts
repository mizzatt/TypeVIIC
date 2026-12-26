import { strip } from './loft.ts'
import { boat, section } from '../config/dimensions.ts'
import { Parts, paint as p, type Point } from './parts.ts'

// Illustrative banks of dark recesses. Vary the pitch at the ends and
// leave the long break over the saddle tanks. They are not through holes.
export function casing(m: Parts) {
  // One stowed stockless anchor. Starboard placement and shape are provisional.
  const x = boat.anchorX
  const z = section(x)[2]
  m.rod(p.trim, [x, 1.01, z - 0.06], [x, 1.01, z + 0.06], 0.205, 0.205, 20)
  m.rod(p.black, [x, 1.01, z + 0.06], [x - 0.21, 0.43, z + 0.11], 0.071)
  for (const side of [-1, 1]) {
    const tip: Point = [x - 0.21 + side * 0.31, 0.64, z + 0.11 - side * 0.05]
    m.rod(p.trim, [x - 0.21, 0.43, z + 0.11], tip, 0.098, 0.073)
    m.rod(p.trim, tip, [tip[0], 0.86, tip[2]], 0.108, 0.021)
  }
  for (const s of [-1, 1]) {
    function edge(x: number, down: number, lift = 0.012): Point {
      const [, , d, y] = section(x)
      return [x, y - down, s * (d + lift)]
    }
    function slot(x: number, width: number, height: number, down: number) {
      // Drape the reveal and backing across the actual taper and sheer.
      // Only millimetres proud of the intact skin, including at the stem.
      const rim: Point[][] = [],
        backing: Point[][] = []
      for (const sign of [1, -1]) {
        for (let i = 0; i <= 8; i++) {
          const a = Math.PI * (i / 8 - 0.5)
          const at = (r: number, lift: number) =>
            edge(x + sign * (width / 2 + r * Math.cos(a)), down + sign * r * Math.sin(a), lift)
          const radius = height / 2
          const inner = at(radius - 0.004, 0.004)
          rim.push([at(radius + 0.014, -0.004), at(radius + 0.006, 0.017), inner])
          backing.push([inner, edge(x, down, 0.004)])
        }
      }
      strip(m, [...rim, rim[0]], p.rail)
      strip(m, [...backing, backing[0]], p.hole)
    }
    for (const [start, count, step, width, height] of [
      [-31.8, 7, 0.5, 0.18, 0.12],
      [-28, 12, 0.52, 0.22, 0.14],
      [-20.54, 8, 0.56, 0.27, 0.14],
      [-15, 6, 0.51, 0.22, 0.09],
      [12.2, 7, 0.53, 0.23, 0.1],
      [16.4, 13, 0.52, 0.25, 0.14],
      [23.9, 8, 0.52, 0.24, 0.14],
      [28.5, 7, 0.45, 0.13, 0.12],
    ])
      for (let i = 0; i < count; i++) {
        const center = start + i * step
        slot(center, width, height, 0.2)
      }
    for (let x = -11.8; x < 11.6; x += 0.54) slot(x, 0.42, 0.07, 0.31)
    for (let x = 28.3; x < 31.3; x += 0.45)
      if (s < 0 || Math.abs(x - boat.anchorX) > 0.26) slot(x, 0, 0.088, 0.335)
    // The Wolf Pack pp. 60–61, U-570 ten-hole curve, mirrored about
    // the centreline. Positions and diameters are visual estimates.
    const vents = [-0.69, -0.575, -0.418, -0.308, -0.151, -0.041, 0.116, 0.226, 0.412, 0.682]
    for (const dx of vents) {
      const r = 0.028 - 0.013 * dx
      const x = boat.deckGunX + dx
      const down = 0.191 - 0.089 * dx * dx
      m.rod(p.hole, edge(x, down, -0.009), edge(x, down, 0.004), r, r, 14)
    }
    // Screened diesel exhaust outlet aft of the saddles.
    m.box(p.trim, edge(-21.5, 0.19), [0.45, 0.29, 0.075])
    for (let i = 0; i < 4; i++)
      m.box(p.hole, edge(-21.5, 0.1 + i * 0.06, 0.053), [0.39, 0.034, 0.024])
  }
}
