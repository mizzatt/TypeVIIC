import { deckGun } from './guns.ts'
import { aerials } from './rigging.ts'
import { boat, section } from '../config/dimensions.ts'
import { Parts, paint as p, type Point } from './parts.ts'

export function deck(m: Parts) {
  deckGun(m)
  aerials(m)
  for (const x of boat.markerBuoys) {
    const y = section(x)[3]
    m.post(p.trim, x, y - 0.02, -0.61, 0.075, 0.45, 0.45, 32)
    m.post(p.steel, x, y + 0.055, -0.61, 0.04, 0.39, 0.39, 32)
    m.ring(p.trim, [x, y + 0.098, -0.61], 0.16, 0.02)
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
        if ((x - start) % 2 === 0 || x === end) {
          m.rod(p.rail, rail(x, 0), rail(x, boat.railHeight), 0.023)
          m.rod(p.trim, rail(x, -0.008), rail(x, 0.02), 0.055)
          m.rod(p.rail, rail(x, 0.02), rail(x, 0.102), 0.041, 0.028)
        }
        if (x > start)
          for (const h of [0.4, boat.railHeight]) m.rod(p.rail, rail(x - 1, h), rail(x, h), 0.015)
      }
    }
    for (const x of boat.bollardStations) {
      const y = section(x)[3]
      m.post(p.trim, x, y, s * 0.36, 0.23, 0.096)
      m.post(p.black, x, y + 0.23, s * 0.36, 0.05, 0.13)
    }
  }
  // Foredeck capstan and a simple stem post. No net cutter on the inspection boat.
  const capstan = section(25)[3]
  m.post(p.rail, 25, capstan, 0, 0.32, 0.24, 0.18)
  m.post(p.trim, 25, capstan + 0.32, 0, 0.09, 0.26)
}
