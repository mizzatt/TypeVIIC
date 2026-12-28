import * as T from 'three'
import { foreRoom as f } from '../config/dimensions.ts'
import { strip } from '../submarine/loft.ts'
import type { Point } from '../submarine/parts.ts'
import { Compartment, c } from './Compartment.ts'
import { pressureSection, floor } from './layout.ts'
import { face, run } from './fittings.ts'
import { foreBerths } from './foreBerths.ts'

const sides = [-1, 1]
export const bowHeights = f.tubeY

// A 01015 section 70 and longitudinal view. Drop the middle of the
// sole, leaving the two narrow shelves at the old outer margin.
function sole(m: Compartment) {
  const margin = floor(f.face)
  function across(x: number, low: boolean): Point[] {
    const { radius, centerY } = pressureSection(x)!
    const w = Math.sqrt((radius - 0.024) ** 2 - (margin - centerY) ** 2)
    const v = low ? f.trench : margin
    return [
      [x, margin, -w],
      [x, margin, -1.163],
      [x, v, -0.574],
      [x, v, 0.574],
      [x, margin, 1.163],
      [x, margin, w],
    ]
  }
  for (const [a, b, low] of [
    [f.aft, 13.5, 0],
    [13.5, 20.55, 1],
    [20.55, 22.95, 0],
  ]) {
    const n = Math.ceil((b - a) / 0.48)
    for (let i = 0; i < n; i++) {
      const p = across(a + ((b - a) * i) / n, !!low),
        q = across(a + ((b - a) * (i + 1)) / n, !!low)
      for (let k = 0; k < 5; k++)
        strip(
          m,
          [
            [p[k], p[k + 1]],
            [q[k], q[k + 1]],
          ],
          k === 2 ? c.deck : c.casting,
        )
    }
    if (low)
      for (const x of [a, b])
        strip(m, [across(x, false).slice(1, -1), across(x, true).slice(1, -1)], c.iron)
  }
  for (const x of [13.371, 20.731]) {
    m.round(c.iron, [x, margin + 0.018, 0], [0.265, 0.036, 1.07], 0.008)
    for (let i = -10; i <= 10; i++)
      m.box(c.zinc, [x, margin + 0.041, i * 0.05], [0.25, 0.013, 0.019])
  }
}

// Six static silhouettes. The four trench rounds stay below the plating.
// The upper two are visible along the board margins and at their noses.
function stowage(m: Compartment) {
  for (const s of sides) {
    for (const [z, y] of [...f.lower, [f.upperZ, f.upperY]]) {
      const upper = y === f.upperY
      const profile = [
        [0, 0],
        [0.055, 0.055],
        [0.49, 0.126],
        [1.215, 0.248],
        [1.39, f.radius],
        [6.14, f.radius],
        [6.348, 0.26],
        [6.55, 0.237],
        [6.711, 0.196],
        [6.84, 0.137],
        [6.916, 0.07],
        [f.reloadLength, 0],
      ]
      m.add(
        upper ? c.shell : c.iron,
        new T.LatheGeometry(
          profile.map(([l, r]) => new T.Vector2(r, l)),
          upper ? 40 : 16,
        ).rotateZ(-Math.PI / 2),
        [f.reloadAft, y, z * s],
      )
      if (!upper) continue
      for (const x of [15.09, 16.65, 18.86, 19.61]) {
        m.axial(c.iron, [x, y, z * s], 0.268, 0.027)
        m.rim(c.tin, [x + 0.017, y, z * s], 0.267, 0.004)
      }
      for (const x of [15.49, 17.404, 19.32]) {
        m.box(c.trim, [x, f.trench + 0.016, z * s], [0.18, 0.032, 0.539])
        for (const a of sides)
          m.round(c.board, [x, f.trench + 0.067, z * s + a * 0.233], [0.179, 0.11, 0.074], 0.009)
        m.axial(c.zinc, [x, y, z * s], 0.274, 0.064)
        for (const dx of [-0.029, 0.029]) m.rim(c.iron, [x + dx, y, z * s], 0.274, 0.004)
      }
    }
  }
  // A narrow run carried on a central web. No transparent floor or
  // inspection cutaway. Removable side boards stop before the noses.
  const mid = (f.boardAft + f.boardFore) / 2
  m.box(c.iron, [mid, -2.169, 0], [6.76, 0.584, 0.021])
  for (let i = 0; i < 5; i++) {
    const x = f.boardAft + (i + 0.5) * 1.372
    for (let k = -2; k <= 2; k++) {
      const l = i === 4 && Math.abs(k) === 2 ? 0.323 : 1.368
      m.round(
        (i + k) % 4 ? c.board : c.planks,
        [x - (1.368 - l) / 2, f.boards - 0.0185, k * 0.104],
        [l, 0.037, 0.101],
        0.004,
      )
      for (const a of [-1, 1])
        m.post(
          c.iron,
          x - (1.368 - l) / 2 + a * (l / 2 - 0.062),
          f.boards - 0.002,
          k * 0.104,
          0.003,
          0.007,
        )
    }
    for (const a of [-1, 1]) {
      const u = x + a * 0.636
      const half = i === 4 && a > 0 ? 0.135 : 0.211
      m.box(c.iron, [u, f.boards - 0.022, 0], [0.039, 0.046, 2 * half + 0.05])
      for (const z of [-half, 0, half]) m.post(c.nickel, u, f.boards, z, 0.005, 0.008, 0.008, 6)
    }
    if (i % 2 === 0) {
      m.round(c.iron, [x, f.boards + 0.001, 0], [0.183, 0.005, 0.082], 0.002)
      m.axial(c.nickel, [x, f.boards + 0.007, 0], 0.008, 0.117)
    }
  }
  for (const s of sides) {
    m.block(mid, s * 0.464, 6.858, 0.288)
    m.box(c.casing, [20.47, -2.266, s * 0.093], [0.131, 0.388, 0.038])
  }
  for (const s of sides) m.box(c.casing, [13.398, -2.12, s * 0.194], [0.185, 0.103, 0.033])
  m.round(c.board, [13.398, -2.053, 0], [0.248, 0.04, 0.488], 0.004)
  m.round(c.board, [20.47, -2.053, 0], [0.154, 0.04, 0.353], 0.004)
}

// P11–12. Dark circular surround and pale face, short grip, central
// scalloped handwheel and small identification plates. No working parts.
function closure(m: Compartment, y: number, s: number) {
  const z = s * f.tubeZ,
    x = f.face
  const a = face(m, [x, y, z], Math.PI / 2)
  m.axial(c.bronze, [x + 1.28, y, z], 0.334, 2.55)
  m.axial(c.iron, [x + 0.037, y, z], 0.37, 0.146)
  m.axial(c.enamel, [x - 0.043, y, z], 0.341, 0.043)
  m.rim(c.black, [x - 0.045, y, z], 0.354, 0.012)
  m.rim(c.tin, [x - 0.066, y, z], 0.327, 0.004)
  for (let i = 0; i < 12; i++) {
    const theta = (i * Math.PI) / 6
    a.pin(c.zinc, 0.354 * Math.sin(theta), 0.354 * Math.cos(theta), 0.036, 0.049, 0.009, 6)
  }
  const id = (y < -1.5 ? 3 : 1) + (s < 0 ? 1 : 0)
  m.round(c.black, a.pos(0, 0.173, 0.068), [0.009, 0.078, 0.07])
  for (let k = 0; k < (id === 4 ? 1 : id); k++) {
    const u = id === 4 ? 0.019 : (k - (id - 1) / 2) * 0.016
    m.rod(c.tin, a.pos(u, 0.148, 0.074), a.pos(u, 0.197, 0.074), 0.002)
  }
  if (id === 4)
    for (const k of sides)
      m.rod(c.tin, a.pos(-0.008, 0.148, 0.074), a.pos(-0.008 + k * 0.013, 0.197, 0.074), 0.002)
  a.pin(c.black, 0, 0.266, 0.063, 0.073, 0.044, 28)
  a.rim(c.bronze, 0.073, 0.039, 0.002)
  m.box(c.black, a.pos(s * 0.151, 0, 0.068), [0.009, 0.069, 0.134])
  for (let k = -2; k <= 2; k++)
    m.box(c.zinc, a.pos(s * 0.151, k * 0.011, 0.073), [0.002, 0.002, 0.108 - Math.abs(k) * 0.013])
  run(
    m,
    c.iron,
    0.011,
    a.pos(s * 0.258, -0.067, 0.063),
    a.pos(s * 0.258, -0.067, 0.122),
    a.pos(s * 0.258, 0.067, 0.122),
    a.pos(s * 0.258, 0.067, 0.063),
  )
  a.wheel(0.056, 0.148, c.black)
  a.pin(c.bronze, 0, 0, 0.164, 0.185, 0.015, 6)
  m.rod(c.black, a.pos(0, -0.043, 0.146), a.pos(0, -0.115, 0.15), 0.009)
  for (const k of [-1, 1]) {
    m.round(c.chalk, a.pos(-s * 0.275, k * 0.055, 0.073), [0.026, 0.022, 0.169])
    m.post(c.zinc, x - 0.06, y + k * 0.055 - 0.038, z + s * 0.347, 0.076, 0.027)
  }
  m.post(c.chalk, x - 0.03, y - 0.391, z, 0.082, 0.027)
  for (const k of [-1, 1]) {
    const u = x + 0.052,
      v = z + k * 0.258
    m.axial(c.casting, [u, y + 0.278, v], 0.063, 0.116)
    m.axial(c.bronze, [u - 0.068, y + 0.278, v], 0.031, 0.023)
    m.axial(c.iron, [u - 0.082, y + 0.278, v], 0.021, 0.009)
  }
}

function forwardEnd(m: Compartment) {
  for (const s of sides) {
    m.block(22.24, s * 0.49, 2.738, 0.76)
    for (const h of bowHeights) closure(m, h, s)
    for (const x of [21.33, 22.52]) {
      m.round(c.casting, [x, -2.143, s * 0.49], [0.19, 0.154, 0.571])
      for (const h of bowHeights) m.rim(c.iron, [x, h, s * 0.49], 0.342, 0.02)
      for (const a of sides) {
        const z = s * 0.49 + a * 0.197
        m.post(c.casting, x, -2.087, z, 0.059, 0.044)
        m.post(c.casting, x, -1.513, z, 0.395, 0.041)
      }
    }
    // P11. Pipe bundles around the closed faces, no simulated circuits.
    for (let k = 0; k < 3; k++) {
      const v = s * (0.936 + 0.074 * k)
      run(
        m,
        k === 1 ? c.bronze : c.chalk,
        0.027,
        [21.31, -0.859, s * 0.78],
        [21.31, -0.859, v],
        [21.31, -1.31 - 0.068 * k, v],
        [21.31, -1.31 - 0.068 * k, s * 0.552],
        [21.31, -1.609, s * 0.552],
      )
      for (const h of [-1.072, -1.217]) m.post(c.iron, 21.31, h, v, 0.034, 0.039, 0.039, 8)
    }
    {
      const h = -1.32
      m.axial(c.casting, [21.088, h, s * 0.864], 0.082, 0.288)
      face(m, [20.944, h, s * 0.864], Math.PI / 2).wheel(0.081, 0.062)
      m.rod(c.casing, [21.148, h, s * 0.864], [21.287, h, s * 0.702], 0.043)
    }
    m.rod(c.casing, [21.347, -0.444, s * 0.087], [21.568, -0.444, s * 0.087], 0.057)
    m.rod(c.casting, [21.33, -1.325, s * 0.75], [21.33, -1.325, s * 1.112], 0.046)
    for (const z of [0.932, 1.059]) {
      run(
        m,
        z < 1 ? c.chalk : c.copper,
        0.024,
        [21.33, -1.326, s * z],
        [21.33, -1.99, s * z],
        [21.33, -1.99, s * 0.739],
      )
      for (const y of [-1.424, -1.855]) m.post(c.iron, 21.33, y, s * z, 0.058, 0.034, 0.034, 8)
    }
    m.round(c.casing, [21.492, -1.233, s * 0.073], [0.133, 1.372, 0.076])
    m.post(c.chalk, 21.547, -2.22, s * 0.087, 1.829, 0.033)
    for (const h of [-1.94, -1.34, -0.635]) m.post(c.iron, 21.547, h, s * 0.087, 0.036, 0.044)
    m.rod(c.casing, [21.547, -0.469, s * 0.087], [21.547, -0.469, s * 0.471], 0.04)
    m.post(c.casing, 21.547, -0.584, s * 0.471, 0.119, 0.046)
  }
  m.block(21.34, 0, 0.55, 0.247)
  m.round(c.casting, [21.252, -0.444, 0], [0.282, 0.2, 0.456], 0.04)
  m.round(c.chalk, [21.096, -0.443, 0], [0.047, 0.164, 0.417])
  face(m, [21.069, -0.45, 0], Math.PI / 2).wheel(0.093, 0.079)
  for (const z of [-0.162, 0.162]) m.box(c.iron, [21.069, -0.447, z], [0.013, 0.12, 0.042])
}

export function bowRoom(m: Compartment) {
  sole(m)
  stowage(m)
  forwardEnd(m)
  foreBerths(m)
}
