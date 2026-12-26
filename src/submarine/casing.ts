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
      const a = x - width / 2,
        b = x + width / 2
      const slope = (section(b)[2] - section(a)[2]) / width
      m.box(p.hole, edge(x, down), [width, height, 0.026], -s * Math.atan(slope))
      for (const end of [a, b])
        m.rod(p.hole, edge(end, down, -0.01), edge(end, down, 0.026), height / 2, height / 2, 12)
    }
    for (const [start, count, step, width, height] of [
      [-31.8, 7, 0.5, 0.18, 0.12],
      [-28, 12, 0.52, 0.22, 0.14],
      [-21.1, 9, 0.56, 0.27, 0.14],
      [-15, 6, 0.51, 0.22, 0.09],
      [12.2, 7, 0.53, 0.23, 0.1],
      [16.4, 13, 0.52, 0.25, 0.14],
      [23.9, 8, 0.52, 0.24, 0.14],
      [28.5, 7, 0.45, 0.13, 0.12],
    ])
      for (let i = 0; i < count; i++) slot(start + i * step, width, height, 0.2)
    for (let x = -11.8; x < 11.6; x += 0.54) slot(x, 0.42, 0.07, 0.31)
    for (let x = 28.3; x < 31.3; x += 0.45)
      m.rod(p.hole, edge(x, 0.33, -0.015), edge(x, 0.33, 0.019), 0.047)
    // Screened diesel exhaust outlet aft of the saddles.
    m.box(p.trim, edge(-21.5, 0.19), [0.45, 0.29, 0.075])
    for (let i = 0; i < 4; i++)
      m.box(p.hole, edge(-21.5, 0.1 + i * 0.06, 0.053), [0.39, 0.034, 0.024])
  }
}
