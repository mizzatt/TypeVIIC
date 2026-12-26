import { boat, section, stations } from '../config/dimensions'
import { Parts, paint as p, type Point } from './parts'

function gun(m: Parts) {
  const x = boat.deckGunX
  m.post(p.rail, x, 1.63, 0, 0.28, 0.62, 0.34)
  m.post(p.steel, x, 1.91, 0, 0.73, 0.31, 0.19)
  m.box(p.rail, [x, 2.75, 0], [1.33, 0.42, 0.46])
  m.rod(p.steel, [x, 2.84, 0], [x + 1.69, 2.94, 0], 0.177, 0.127)
  m.rod(p.rail, [x + 1.68, 2.94, 0], [x + 4.14, 3.09, 0], 0.112, 0.078)
  m.rod(p.black, [x + 4.07, 3.087, 0], [x + 4.24, 3.1, 0], 0.101)
  for (const s of [-1, 1]) {
    m.box(p.steel, [x, 2.63, s * 0.29], [0.66, 0.48, 0.124])
    m.rod(p.trim, [x - 0.18, 2.61, s * 0.26], [x - 0.18, 2.61, s * 0.63], 0.044)
    m.rod(p.rail, [x - 0.18, 2.61, s * 0.58], [x - 0.18, 2.61, s * 0.62], 0.19)
    m.rod(p.rail, [x - 0.38, 2.45, s * 0.37], [x - 0.46, 2.9, s * 0.94], 0.041)
    m.box(p.trim, [x - 0.52, 2.92, s * 0.94], [0.32, 0.096, 0.081])
  }
}
export function deck(m: Parts) {
  gun(m)
  for (let i = 1; i < stations.length; i++) {
    const [a, , b, c] = stations[i - 1],
      [x, , d, y] = stations[i]
    for (let j = -10; j <= 10; j++) {
      const z = 0.13 * j
      if (Math.abs(z) < Math.min(b, d)) m.rod(p.black, [a, c, z], [x, y, z], 0.011, 0.011, 4)
    }
  }
  for (const x of boat.hatchStations) {
    const y = section(x)[3]
    m.post(p.trim, x, y - 0.04, 0, 0.14, 0.48, 0.48, 28)
    m.post(p.steel, x, y + 0.1, 0, 0.06, 0.404, 0.404, 28)
    m.ring(p.rail, [x, y + 0.18, 0], 0.26, 0.025)
    m.box(p.trim, [x, y + 0.184, 0], [0.54, 0.04, 0.044])
  }
  for (const s of [-1, 1]) {
    const rail = (x: number, h: number): Point => [
      x,
      section(x)[3] + h,
      s * (section(x)[2] - 0.066),
    ]
    for (const [start, end] of boat.railSpans) {
      for (let x = start; x <= end; x += 1) {
        if ((x - start) % 2 === 0 || x === end)
          m.rod(p.rail, rail(x, 0), rail(x, boat.railHeight), 0.023)
        if (x > start)
          for (const h of [0.4, boat.railHeight]) m.rod(p.rail, rail(x - 1, h), rail(x, h), 0.015)
      }
    }
    for (const x of boat.bollardStations) {
      const y = section(x)[3]
      m.post(p.trim, x, y, s * 0.36, 0.23, 0.096)
      m.post(p.black, x, y + 0.23, s * 0.36, 0.05, 0.13)
    }
    m.rod(p.rail, [-31, 1.26, s * 0.66], [-31.36, 2.43, s * 0.58], 0.041)
    aerial(m, [-31.36, 2.43, s * 0.58], [-1.27, 5.94, s * 0.66])
  }
  m.rod(p.rail, [32.55, 2.37, 0], [32.99, 3.44, 0], 0.048)
  m.rod(p.rail, [31.77, 2.35, 0], [32.99, 3.44, 0], 0.034)
  aerial(m, [1.78, 6.34, -0.24], [32.99, 3.44, 0])
}
function aerial(m: Parts, a: Point, b: Point) {
  const point = (t: number): Point => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t - 0.69 * t * (1 - t),
    a[2] + (b[2] - a[2]) * t,
  ]
  for (let i = 0; i < 20; i++) m.rod(p.black, point(i / 20), point((i + 1) / 20), 0.017)
  for (const t of [0.09, 0.11, 0.13, 0.85, 0.87, 0.89])
    m.rod(p.trim, point(t), point(t + 0.011), 0.056)
}
