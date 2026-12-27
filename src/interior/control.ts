import * as T from 'three'
import { instruments, passage } from '../config/dimensions.ts'
import { Compartment, c } from './Compartment.ts'
import { floor } from './layout.ts'

function station(m: Compartment, x: number, y: number, top: number, r: number) {
  m.post(c.casing, x, y, 0, top - y, r, r, 32)
  for (const h of [0.15, 1.05, 1.61]) m.post(c.nickel, x, y + h, 0, 0.058, r + 0.025)
  m.round(c.iron, [x, y + 1.359, -r], [0.303, 0.31, 0.194])
  m.rod(c.brass, [x, y + 1.39, -r - 0.09], [x, y + 1.39, -r - 0.13], 0.057)
  m.rod(c.black, [x, y + 1.39, -r - 0.129], [x, y + 1.39, -r - 0.18], 0.04, 0.056)
  for (const a of [-1, 1]) {
    m.rod(c.nickel, [x, y + 1.14, -r], [x + a * 0.23, y + 1.14, -r - 0.071], 0.017)
    m.post(c.black, x + a * 0.23, y + 1.11, -r - 0.071, 0.138, 0.024)
  }
}
export function control(m: Compartment) {
  const y = floor(1),
    attack = instruments.attack.x,
    search = instruments.search.x
  station(m, search, y, 0.431, 0.126)
  m.block(search, -0.073, 0.38, 0.44)
  m.post(c.sage, attack, y, 0, 2.417, 0.39, 0.39, 40)
  for (const h of [0.22, 1.51, 2.04]) m.post(c.iron, attack, y + h, 0, 0.054, 0.406)
  m.block(attack, 0, 0.84, 0.84)
  station(m, attack, passage.towerFloor, 3.06, 0.206)
  m.block(attack, -0.064, 0.464, 0.563, 'tower')
  m.round(c.sage, [3.209, 1.86, 0], [0.295, 0.781, 0.606])
  m.block(3.209, 0, 0.366, 0.606, 'tower')
  for (const z of [-0.137, 0.137]) {
    m.axial(c.iron, [3.048, 1.966, z], 0.113, 0.075)
    m.axial(c.face, [3.008, 1.966, z], 0.087, 0.01)
    m.rod(c.iron, [3.001, 1.966, z], [3.001, 2.009, z + 0.039], 0.006)
    m.axial(c.brass, [3.01, 1.671, z], 0.039, 0.072)
  }
  m.round(c.leather, [1.99, 1.07, 0.03], [0.26, 0.09, 0.304])
  m.post(c.iron, 1.99, passage.towerFloor, 0.03, 0.44, 0.073)
  m.block(1.99, 0.03, 0.26, 0.304, 'tower')
  // Starboard control faces and two prominent wheel silhouettes, ONI 19.
  for (let i = 0; i < 4; i++) {
    const x = 0.405 + 1.24 * i
    m.block(x, 1.428, 1.24, 0.748)
    m.round(c.casing, [x, y + 0.51, 1.45], [1.211, 1.02, 0.7])
    m.round(c.rib, [x, y + 1.31, 1.32], [1.2, 0.736, 0.35])
    m.round(c.enamel, [x, y + 1.31, 1.13], [1.132, 0.673, 0.047])
    for (const dx of [-0.32, 0, 0.32]) {
      const p = x + dx,
        h = y + 1.401,
        r = dx ? 0.114 : 0.137
      m.rod(c.iron, [p, h, 1.12], [p, h, 1.038], r, r, 28)
      m.rod(c.face, [p, h, 1.038], [p, h, 1.031], r - 0.019, r - 0.019, 28)
      // A common printed face for scale, without an instrument simulation.
      for (let j = -4; j <= 4; j++) {
        const a = j * 0.52
        m.rod(
          c.black,
          [p + r * 0.59 * Math.sin(a), h + r * 0.59 * Math.cos(a), 1.03],
          [p + r * 0.74 * Math.sin(a), h + r * 0.74 * Math.cos(a), 1.03],
          0.003,
        )
      }
      m.rod(c.black, [p, h, 1.029], [p - 0.045, h + 0.046, 1.029], 0.005)
    }
    if (i >= 2) {
      m.add(c.iron, new T.TorusGeometry(0.248, 0.022, 8, 40), [x, y + 0.931, 0.945])
      m.rod(c.brass, [x, y + 0.931, 0.916], [x, y + 0.931, 1.21], 0.051)
      for (let j = 0; j < 4; j++) {
        const a = 0.65 + (j * Math.PI) / 2
        m.rod(
          c.iron,
          [x, y + 0.931, 0.945],
          [x + 0.245 * Math.cos(a), y + 0.931 + 0.245 * Math.sin(a), 0.945],
          0.013,
        )
      }
      m.block(x, 0.99, 0.56, 0.184)
    }
  }
  for (const s of [-1, 1]) {
    m.rod(c.iron, [-1.19, -0.19, s * 0.93], [5.15, -0.19, s * 0.93], 0.074, 0.074, 16)
    for (const x of [-0.81, 0.41, 1.63, 2.85, 4.07]) {
      m.rod(c.rib, [x, -0.19, s * 0.93], [x, 0.18, s * 0.74], 0.033)
      m.axial(c.nickel, [x, -0.19, s * 0.93], 0.083, 0.061)
    }
  }
  // Port chart surface and aft pump volumes.
  m.block(2.736, -1.39, 2.56, 0.73)
  m.round(c.casing, [2.736, y + 0.443, -1.39], [2.45, 0.86, 0.622])
  m.round(c.oak, [2.736, y + 0.904, -1.39], [2.56, 0.078, 0.73])
  m.box(c.linen, [2.575, y + 0.946, -1.32], [1.1, 0.008, 0.526], 0.064)
  for (const s of [-1, 1]) {
    m.block(-0.688, s * 1.29, 0.682, 0.691)
    m.post(c.casing, -0.688, y, s * 1.29, 0.872, 0.34)
    m.post(c.iron, -0.688, y + 0.87, s * 1.29, 0.605, 0.252)
    m.post(c.nickel, -0.688, y + 1.43, s * 1.29, 0.086, 0.264)
  }
}
