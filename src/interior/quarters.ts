import { Compartment, c } from './Compartment.ts'
import { floor, pressureSection } from './layout.ts'
const sides = [-1, 1]

function bunk(m: Compartment, x: number, z: number, count: number, l = 1.86) {
  const y = floor(x),
    s = Math.sign(z)
  m.block(x, z, l, 0.65)
  m.box(c.trim, [x, y + 0.14, z], [l, 0.28, 0.61])
  for (const dx of sides)
    m.post(c.nickel, x + dx * (l / 2 - 0.025), y, z - s * 0.29, 0.3 + count * 0.54, 0.017)
  for (let i = 0; i < count; i++) {
    const h = y + 0.3 + i * 0.54
    m.round(c.oak, [x, h, z], [l, 0.082, 0.63])
    m.round(c.canvas, [x, h + 0.106, z], [l - 0.035, 0.15, 0.595], 0.055)
    m.round(c.linen, [x + 0.63, h + 0.218, z], [0.38, 0.11, 0.48], 0.05)
    m.round(c.casing, [x - 0.64, h + 0.201, z], [0.46, 0.05, 0.6])
    const edge = z - s * 0.307
    m.rod(c.nickel, [x - l / 2, h + 0.27, edge], [x + l / 2, h + 0.27, edge], 0.014)
    for (const a of [-0.36, 0, 0.36]) m.post(c.brass, x + a, h, edge, 0.27, 0.011)
  }
}
function cupboard(m: Compartment, x: number, z: number, l: number, height = 1.5, width = 0.47) {
  const y = floor(x),
    s = Math.sign(z),
    face = z - (s * width) / 2
  m.block(x, z, l, width)
  m.round(c.trim, [x, y + height / 2, z], [l, height, width])
  const n = Math.ceil(l / 0.55)
  for (let i = 0; i < n; i++) {
    const u = x + ((i + 0.5) / n - 0.5) * l
    m.round(c.oak, [u, y + height / 2, face], [l / n - 0.02, height - 0.085, 0.026])
    m.rod(
      c.brass,
      [u + 0.1, y + height * 0.61, face],
      [u + 0.1, y + height * 0.61, face - s * 0.046],
      0.022,
    )
  }
}
function table(m: Compartment, x: number, z: number, length: number) {
  const y = floor(x)
  m.block(x, z, length, 0.48)
  for (const a of sides) m.post(c.casing, x + a * length * 0.34, y, z, 0.72, 0.036)
  m.round(c.planks, [x, y + 0.74, z], [length, 0.063, 0.48])
}
function partition(m: Compartment, x: number, z: number, l: number, w: number) {
  const y = floor(x)
  m.block(x, z, l, w)
  const end = pressureSection(x)!
  const h = Math.min(
    1.78,
    end.centerY - y + Math.sqrt((end.radius - 0.08) ** 2 - (Math.abs(z) + w / 2) ** 2),
  )
  m.box(c.oak, [x, y + h / 2, z], [l, h, w])
  m.box(c.trim, [x, y + h, z], [l + 0.016, 0.045, w + 0.018])
}

export function aftQuarters(m: Compartment) {
  // Galley to port opposite the heads and stores.
  const y = floor(-6.64)
  cupboard(m, -6.67, -0.91, 1.34, 0.8, 0.76)
  m.round(c.nickel, [-6.67, y + 0.827, -0.91], [1.39, 0.065, 0.79])
  m.round(c.iron, [-6.32, y + 0.855, -0.9], [0.51, 0.04, 0.42])
  for (const z of [-1.07, -0.76]) m.post(c.black, -6.97, y + 0.856, z, 0.027, 0.127)
  m.round(c.sage, [-6.65, y + 1.57, -1.01], [1.2, 0.18, 0.57])
  for (const x of [-7.11, -6.18]) m.post(c.iron, x, y + 0.84, -1.14, 0.68, 0.031)
  m.block(-6.65, -0.97, 1.25, 0.8)
  partition(m, -6.64, 0.57, 1.56, 0.064)
  partition(m, -5.87, 0.94, 0.068, 0.8)
  for (const s of sides) {
    for (const x of [-4.9, -3.01]) bunk(m, x, s * 0.773, 3)
    cupboard(m, -3.91, s * 1.28, 3.68, 1.25, 0.32)
  }
}

export function forwardQuarters(m: Compartment) {
  // Port captain and wardroom opposite the listening and radio recesses.
  const y = floor(7)
  bunk(m, 7.39, -1.25, 1)
  table(m, 7.19, -0.71, 1.02)
  for (const x of [6.03, 7.38, 8.73]) partition(m, x, 1, 0.055, 1.15)
  for (const x of [6.7, 8.05]) {
    table(m, x, 1.25, 1.22)
    m.round(c.iron, [x, y + 1.15, 1.305], [1.09, 0.66, 0.37])
    for (const dx of [-0.27, 0.27]) {
      m.round(c.casing, [x + dx, y + 1.16, 1.11], [0.51, 0.56, 0.055])
      for (let j = 0; j < 6; j++)
        m.box(c.black, [x + dx, y + 1.09 + 0.028 * j, 1.078], [0.34, 0.012, 0.009])
    }
    partition(m, x + 0.46, 0.43, 0.37, 0.046)
  }
  partition(m, 8.49, -0.97, 0.05, 1.17)
  bunk(m, 9.54, -1.18, 1)
  table(m, 9.59, -0.6, 1.45)
  bunk(m, 9.75, 1.04, 2)
  for (const s of sides) {
    partition(m, 10.75, s * 0.96, 0.057, 1.11)
    bunk(m, 11.69, s * 0.92, 2, 1.8)
    cupboard(m, 12.72, s * 0.83, 0.29, 1.48, 0.71)
  }
}
export function bowRoom(m: Compartment) {
  const y = floor(17)
  for (const s of sides) {
    for (const x of [14.75, 16.73, 18.71]) bunk(m, x, s * 0.893, 2)
    m.box(c.iron, [17.05, y + 1.78, s * 0.359], [6.81, 0.076, 0.075])
    m.box(c.rib, [17.05, y + 1.731, s * 0.359], [6.81, 0.024, 0.145])
    for (const x of [14.12, 15.94, 17.8, 19.83]) {
      const end = pressureSection(x)!
      const h = end.centerY - y + Math.sqrt((end.radius - 0.035) ** 2 - 0.359 ** 2)
      m.post(c.casing, x, y + 1.8, s * 0.359, h - 1.8, 0.026)
    }
    for (const h of [-1.13, -2.05]) breech(m, 21.14, h, s * 0.481, 1)
  }
}
export function breech(m: Compartment, x: number, y: number, z: number, dir: number) {
  // Only the sealed room-side housings. No bore or internal mechanisms.
  m.axial(c.casing, [x + dir * 1.28, y, z], 0.343, 2.55)
  m.axial(c.enamel, [x, y, z], 0.37, 0.104)
  m.axial(c.sage, [x - dir * 0.062, y, z], 0.303, 0.054)
  m.rim(c.nickel, [x - dir * 0.09, y, z], 0.266, 0.014)
  m.round(c.iron, [x - dir * 0.11, y, z], [0.065, 0.085, 0.54])
  m.axial(c.brass, [x - dir * 0.16, y, z], 0.065, 0.086)
  m.block(x + dir * 1.12, z, 2.65, 0.76)
}
