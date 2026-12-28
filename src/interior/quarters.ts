import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { LatheGeometry, Vector2 } from 'three'
import { desk, receiver, stove } from './cabins.ts'
import { handle, face, run } from './fittings.ts'
import { Compartment, c } from './Compartment.ts'
import { floor, pressureSection } from './layout.ts'
const sides = [-1, 1]

// Soft folds and a compressed edge where the pillow meets the mattress.
function bedding(m: Compartment, x: number, y: number, z: number, pillow: boolean) {
  const g = new RoundedBoxGeometry(
    pillow ? 0.397 : 0.491,
    pillow ? 0.131 : 0.139,
    pillow ? 0.497 : 0.57,
    5,
    0.058,
  )
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i),
      b = p.getY(i),
      d = p.getZ(i)
    const ripple = Math.sin(39 * a + 13 * d + x * 2.7) * 0.007 + Math.sin(d * 65 + a * 17) * 0.004
    const loft = pillow ? 1.32 - 9 * a * a - 6 * d * d : 1 - 0.73 * d * d
    p.setXYZ(i, a + ripple, b < 0 ? b : b * loft + ripple, d + Math.sin(32 * a + y) * 0.006)
  }
  g.computeVertexNormals()
  m.add(pillow ? c.linen : c.wool, g.rotateY(0.077 * Math.cos(x * 8 + y + z)), [x, y, z])
}
function bunk(m: Compartment, x: number, z: number, count: number, l = 1.86) {
  const y = floor(x),
    s = Math.sign(z)
  m.block(x, z, l, 0.65)
  m.box(c.trim, [x, y + 0.14, z], [l, 0.28, 0.61])
  if (x > 6 && x < 13) {
    // Tongued timber facing behind the transom seats and berths.
    const height = count === 1 ? 1.21 : 1.435
    for (let k = 0; k < 12; k++)
      m.box(
        k % 3 ? c.oak : c.planks,
        [x + ((k - 5.5) * l) / 12, y + height / 2, z + s * 0.33],
        [l / 12 - 0.003, height, 0.031],
      )
    m.box(c.trim, [x, y + height, z + s * 0.318], [l, 0.045, 0.076])
    if (count === 1)
      m.round(c.leather, [x, y + 0.766, z + s * 0.263], [l - 0.074, 0.429, 0.089], 0.044)
  }
  const front = z - s * 0.313
  for (const a of [-1, 1]) {
    m.round(c.oak, [x + a * l * 0.244, y + 0.149, front], [l * 0.473, 0.203, 0.028])
    handle(m, x + a * l * 0.244, y + 0.152, front - s * 0.012, -s)
    m.post(c.casing, x + a * (l / 2 - 0.027), y, z + s * 0.276, (count - 1) * 0.54 + 0.567, 0.019)
  }
  for (const dx of sides)
    m.post(c.nickel, x + dx * (l / 2 - 0.025), y, z - s * 0.29, (count - 1) * 0.54 + 0.567, 0.017)
  for (let i = 0; i < count; i++) {
    const h = y + 0.3 + i * 0.54
    m.round(c.oak, [x, h, z], [l, 0.082, 0.63])
    m.round(c.canvas, [x, h + 0.106, z], [l - 0.035, 0.15, 0.595], 0.055)
    if (count > 1) bedding(m, x + 0.619, h + 0.242, z, true)
    if (i === count - 1)
      for (const a of sides)
        m.rod(
          c.nickel,
          [x + a * (l / 2 - 0.026), h + 0.266, z - s * 0.29],
          [x + a * (l / 2 - 0.026), h + 0.266, z + s * 0.276],
          0.016,
        )
    if (count > 1) {
      const end = x - 0.592 + Math.sin(x * 4 + i) * 0.039
      bedding(m, end, h + 0.246, z, false)
      m.round(c.wool, [end + 0.03, h + 0.331, z], [0.38, 0.058, 0.526], 0.028)
      for (const dx of [-0.117, -0.097])
        m.box(c.canvas, [end + dx, h + 0.361, z], [0.008, 0.003, 0.471])
    } else m.round(c.leather, [x, h + 0.209, z], [l - 0.021, 0.091, 0.598], 0.043)
    m.axial(c.linen, [x, h + 0.112, z - s * 0.296], 0.006, l - 0.144)
    for (const a of sides) {
      const u = x + a * (l / 2 - 0.025)
      m.post(c.brass, u, h - 0.027, z - s * 0.29, 0.073, 0.026)
      m.rod(c.iron, [u, h - 0.036, z - s * 0.296], [u, h - 0.036, z + s * 0.296], 0.023)
    }
    const edge = z - s * 0.307
    if (count === 1) continue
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
    for (let j = 0; j < 4; j++)
      m.box(
        c.trim,
        [u, y + height - 0.144 - 0.031 * j, face - s * 0.014],
        [(l / n) * 0.573, 0.014, 0.014],
      )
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
    x > 5 ? 1.696 : 1.747,
    end.centerY - y + Math.sqrt((end.radius - 0.08) ** 2 - (Math.abs(z) + w / 2) ** 2),
  )
  m.box(c.oak, [x, y + h / 2, z], [l, h, w])
  m.box(c.trim, [x, y + h, z], [l + 0.016, 0.045, w + 0.018])
}

export function aftQuarters(m: Compartment) {
  // Galley to port opposite the heads and stores.
  const y = floor(-6.64)
  // Split the joinery and counter at the basin, leaving an actual well.
  cupboard(m, -6.955, -0.91, 0.79, 0.798, 0.76)
  cupboard(m, -6.289, -0.91, 0.541, 0.622, 0.76)
  m.round(c.nickel, [-6.962, y + 0.827, -0.91], [0.804, 0.065, 0.79])
  m.round(c.nickel, [-6.016, y + 0.827, -0.91], [0.088, 0.065, 0.79])
  for (const a of sides) {
    m.box(c.nickel, [-6.31, y + 0.827, -0.9 + a * 0.295 - 0.005], [0.5, 0.064, a > 0 ? 0.19 : 0.21])
    m.box(c.zinc, [-6.31 + a * 0.25, y + 0.735, -0.9], [0.014, 0.246, 0.417])
    m.box(c.zinc, [-6.31, y + 0.735, -0.9 + a * 0.201], [0.494, 0.246, 0.014])
  }
  m.box(c.oak, [-6.284, y + 0.708, -0.543], [0.545, 0.18, 0.032])
  m.box(c.zinc, [-6.31, y + 0.623, -0.9], [0.503, 0.017, 0.409])
  m.post(c.black, -6.338, y + 0.63, -0.977, 0.006, 0.029)
  m.ring(c.nickel, [-6.338, y + 0.637, -0.977], 0.031, 0.004)
  stove(m)
  m.round(c.sage, [-6.65, y + 1.576, -1.01], [1.297, 0.154, 0.57])
  for (const x of [-7.289, -6.036]) m.post(c.iron, x, y + 0.84, -1.243, 0.68, 0.031)
  m.block(-6.65, -0.97, 1.25, 0.8)
  partition(m, -6.64, 0.57, 1.56, 0.064)
  partition(m, -5.87, 0.94, 0.068, 0.8)
  for (const s of sides) {
    for (const x of [-4.9, -3.01]) bunk(m, x, s * 0.811, 3)
    cupboard(m, -3.91, s * 1.308, 3.68, 1.25, 0.32)
  }
}

export function forwardQuarters(m: Compartment) {
  // Port captain and wardroom opposite the listening and radio recesses.
  desk(m, 7.19, -0.71, 1.02)
  desk(m, 9.59, -0.6, 1.45)
  bunk(m, 7.39, -1.25, 1)
  table(m, 7.19, -0.71, 1.02)
  for (const x of [5.973, 7.257, 8.73]) partition(m, x, 0.997, 0.04, 1.157)
  for (const x of [6.61, 7.996]) {
    table(m, x, 1.25, 1.22)
    receiver(m, x, x < 7)
    const y = floor(x)
    m.round(c.oak, [x, y + 1.615, 1.32], [1.23, 0.059, 0.413])
    for (const u of [x - 0.594, x + 0.594]) {
      m.post(c.trim, u, y + 0.755, 1.164, 0.868, 0.025)
      m.post(c.trim, u, y + 0.755, 1.43, 0.868, 0.025)
    }
    m.round(c.trim, [x + 0.46, y + 1.278, 0.404], [0.291, 0.68, 0.026])
    m.round(c.oak, [x + 0.46, y + 1.278, 0.388], [0.252, 0.636, 0.023])
    handle(m, x + 0.46, y + 1.136, 0.377, -1)
    partition(m, x + 0.46, 0.43, 0.37, 0.046)
  }
  // Upper lockers rest on the panelled backs of the transoms.
  for (const x of [7.39, 9.54]) {
    const y = floor(x)
    m.box(c.trim, [x, y + 1.329, -1.369], [1.834, 0.237, 0.319])
    for (const a of [-1, 0, 1]) {
      const u = x + a * 0.599
      m.round(c.oak, [u, y + 1.327, -1.205], [0.585, 0.202, 0.026])
      face(m, [u, y + 1.291, -1.19], Math.PI).pin(c.brass, 0, 0, 0, 0.027, 0.019)
      for (const dx of [-0.228, 0.228])
        m.box(c.brass, [u + dx, y + 1.412, -1.185], [0.053, 0.026, 0.014])
    }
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
  // P10, centre support, connections and small indicators between the closed pairs.
  m.block(21.21, 0, 0.55, 0.241)
  m.round(c.casing, [21.18, y + 0.761, 0], [0.313, 1.531, 0.199])
  for (const h of [0.437, 0.917, 1.29]) face(m, [21.025, y + h, 0], Math.PI / 2).dial(0.093, true)
  for (const s of sides) {
    m.post(c.brass, 21.05, y + 0.034, s * 0.106, 1.42, 0.016)
    m.rod(c.sage, [21.197, y + 1.28, 0], [21.197, y + 1.28, s * 0.724], 0.052)
    m.post(c.sage, 21.197, y + 0.93, s * 0.622, 0.35, 0.052)
  }
  for (const x of [15.1, 17.48, 19.86]) {
    m.box(c.trim, [x, y + 0.009, 0], [1.312, 0.019, 0.829])
    m.box(c.planks, [x, y + 0.019, 0], [1.287, 0.013, 0.805])
    for (const a of sides) {
      m.box(c.iron, [x + a * 0.49, y + 0.026, 0], [0.119, 0.009, 0.087])
      m.axial(c.nickel, [x + a * 0.49, y + 0.032, 0], 0.009, 0.095)
    }
  }
  for (const s of sides) {
    for (const x of [14.75, 16.73, 18.71]) bunk(m, x, s * 0.893, 2)
    for (const x of [14.75, 16.73, 18.71]) {
      m.round(c.trim, [x, y + 1.362, s * 0.849], [1.85, 0.309, 0.282])
      for (const a of [-1, 0, 1]) {
        m.round(c.oak, [x + 0.609 * a, y + 1.364, s * 0.707], [0.58, 0.293, 0.034])
        handle(m, x + 0.609 * a, y + 1.362, s * 0.691, -s)
        for (const dx of [-0.226, 0.226])
          m.box(c.brass, [x + 0.609 * a + dx, y + 1.239, s * 0.685], [0.063, 0.051, 0.018])
      }
      for (const a of sides) {
        m.rod(
          c.iron,
          [x + a * 0.9, y + 1.204, s * 0.694],
          [x + a * 0.9, y + 1.204, s * 1.094],
          0.024,
        )
        m.post(c.iron, x + a * 0.9, y + 1.12, s * 0.799, 0.101, 0.022)
        m.rod(c.iron, [x + a * 0.9, y + 1.12, s * 0.603], [x + a * 0.9, y + 1.12, s * 0.917], 0.019)
      }
    }
    m.box(c.iron, [16.79, y + 1.811, s * 0.359], [6.29, 0.076, 0.075])
    m.box(c.rib, [16.79, y + 1.761, s * 0.359], [6.29, 0.024, 0.145])
    for (const x of [14.12, 15.94, 17.8, 19.83]) {
      const end = pressureSection(x)!
      const h = end.centerY - y + Math.sqrt((end.radius - 0.035) ** 2 - 0.359 ** 2)
      m.post(c.casing, x, y + 1.819, s * 0.359, h - 1.819, 0.026)
    }
    for (const h of bowHeights) breech(m, 21.12, h, s * 0.49, 1)
    for (const x of [21.33, 22.52]) {
      m.round(c.casting, [x, y + 0.077, s * 0.49], [0.19, 0.154, 0.571])
      m.rim(c.iron, [x, -1.775, s * 0.49], 0.347, 0.022)
      m.rim(c.iron, [x, -0.855, s * 0.49], 0.347, 0.022)
      for (const a of sides) {
        const z = s * 0.49 + a * 0.197
        m.post(c.casting, x, y + 0.136, z, 0.037, 0.045)
        m.post(c.casting, x, -1.496, z, 0.36, 0.041)
      }
    }
    run(
      m,
      c.brass,
      0.021,
      [21.25, -0.584, s * 0.49],
      [21.25, -0.341, s * 0.49],
      [21.25, -0.341, s * 0.162],
      [21.25, -0.799, s * 0.162],
      [21.25, -0.799, 0],
    )
    m.rod(c.casting, [19.882, y + 1.809, s * 0.36], [20.38, y + 1.809, s * 0.36], 0.042)
    m.rod(c.iron, [20.38, y + 1.809, s * 0.36], [20.38, y + 1.809, s * 0.557], 0.042)
  }
}
export const bowHeights = [-0.855, -1.775]
export function breech(m: Compartment, x: number, y: number, z: number, dir: number) {
  // Only the sealed room-side housings. No bore or internal mechanisms.
  m.axial(c.casing, [x + dir * 1.28, y, z], 0.343, 2.55)
  m.axial(c.enamel, [x, y, z], 0.37, 0.104)
  const profile = [
    [0, 0.12],
    [0.112, 0.115],
    [0.217, 0.091],
    [0.257, 0.074],
    [0.267, 0.069],
    [0.276, 0.071],
    [0.285, 0.085],
    [0.3, 0.086],
    [0.311, 0.074],
    [0.311, 0.046],
    [0, 0.046],
  ]
  m.add(
    c.sage,
    new LatheGeometry(
      profile.map(([r, d]) => new Vector2(r, d)),
      64,
    ).rotateZ((dir * Math.PI) / 2),
    [x, y, z],
  )
  m.rim(c.nickel, [x - dir * 0.084, y, z], 0.291, 0.009)
  m.rim(c.casting, [x - dir * 0.047, y, z], 0.365, 0.014)
  m.round(c.casting, [x - dir * 0.133, y, z], [0.052, 0.091, 0.635], 0.024)
  m.round(c.rib, [x - dir * 0.158, y, z], [0.017, 0.052, 0.521], 0.008)
  m.axial(c.brass, [x - dir * 0.174, y, z], 0.059, 0.061)
  const f = face(m, [x, y, z], (dir * Math.PI) / 2)
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8
    f.pin(c.iron, 0.337 * Math.cos(a), 0.337 * Math.sin(a), 0.051, 0.073, 0.015, 6)
  }
  f.wheel(0.133, 0.217, c.black)
  // Manual designations I–V. Plate location and numbering order are visual estimates.
  const id = dir < 0 ? 5 : (y < -1.5 ? 3 : 1) + (z < 0 ? 1 : 0)
  m.round(c.black, f.pos(0, 0.187, 0.102), [0.013, 0.059, 0.124])
  const strokes = id < 4 ? id : id === 4 ? 1 : 0
  for (let i = 0; i < strokes; i++) {
    const u = id === 4 ? 0.034 : (i - (strokes - 1) / 2) * 0.023
    m.rod(c.face, f.pos(u, 0.17, 0.111), f.pos(u, 0.204, 0.111), 0.004)
  }
  if (id >= 4) {
    const u = id === 4 ? -0.01 : 0
    for (const s of sides)
      m.rod(c.face, f.pos(u, 0.17, 0.111), f.pos(u + s * 0.017, 0.204, 0.111), 0.004)
  }
  for (const a of sides)
    m.round(c.nickel, [x - dir * 0.106, y, z + a * 0.301], [0.147, 0.156, 0.053])
  m.block(x + dir * 1.12, z, 2.738, 0.76)
}
