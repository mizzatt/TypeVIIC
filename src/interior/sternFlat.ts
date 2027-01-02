import * as T from 'three'
import { aftHousing } from '../config/dimensions.ts'
import { Compartment, c } from './Compartment.ts'
import { face, run } from './fittings.ts'
import { pressureSection } from './layout.ts'
import { bag } from './foreBerths.ts'

const sides = [-1, 1]
const { x, y, radius: r } = aftHousing
const tau = 2 * Math.PI

// ONI enclosure C, photograph 33. Only the closed, room-facing casting.
export function sternDoor(m: Compartment) {
  const front = face(m, [x, y, 0], -Math.PI / 2)
  m.axial(c.casing, [x - 1.045, y, 0], r - 0.016, 2.09)
  m.axial(c.casting, [x - 0.047, y, 0], r + 0.017, 0.126)
  const profile = [
    [0, 0.066],
    [0.162, 0.065],
    [0.284, 0.06],
    [0.307, 0.055],
    [0.318, 0.049],
    [0.324, 0.041],
    [0.327, 0.029],
    [0.327, 0.01],
    [0, 0.01],
  ]
  m.add(
    c.enamel,
    new T.LatheGeometry(
      profile.map(([radius, d]) => new T.Vector2(radius, d)),
      80,
    ).rotateZ(-Math.PI / 2),
    [x, y, 0],
  )
  front.rim(c.black, 0.019, 0.33, 0.007)
  front.rim(c.nickel, 0.018, 0.346, 0.009)
  for (let j = 0; j < 18; j++) {
    const a = (j * tau) / 18
    front.pin(c.iron, 0.354 * Math.sin(a), 0.354 * Math.cos(a), 0.013, 0.029, 0.009, 6)
  }
  // Small scalloped rim, rather than the generic large spoked wheel.
  const points = Array.from({ length: 60 }, (_, i) => {
    const a = (i * tau) / 60,
      radius = 0.048 - 0.004 * Math.cos(6 * a)
    return new T.Vector3(...front.pos(radius * Math.sin(a), radius * Math.cos(a), 0.142))
  })
  m.add(c.black, new T.TubeGeometry(new T.CatmullRomCurve3(points, true), 72, 0.007, 8, true))
  front.pin(c.casting, 0, 0, 0.064, 0.094, 0.039, 28)
  front.pin(c.nickel, 0, 0, 0.091, 0.14, 0.012)
  for (let j = 0; j < 6; j++) {
    const a = (j * tau) / 6
    m.rod(
      c.iron,
      front.pos(0, 0, 0.141),
      front.pos(0.045 * Math.sin(a), 0.045 * Math.cos(a), 0.142),
      0.005,
    )
  }
  front.pin(c.iron, 0, 0, 0.133, 0.151, 0.019, 20)
  front.pin(c.brass, 0, 0, 0.15, 0.159, 0.009, 6)
  for (const [u, v, w, h] of [
    [0, 0.115, 0.056, 0.069],
    [0, -0.115, 0.11, 0.045],
    [-0.16, -0.026, 0.126, 0.066],
  ]) {
    m.round(c.black, front.pos(u, v, 0.066), [0.008, h, w], 0.003)
    for (const s of sides) front.pin(c.nickel, u + s * (w / 2 - 0.005), v, 0.069, 0.072, 0.002)
  }
  for (const s of sides)
    m.rod(c.face, front.pos(0, 0.091, 0.071), front.pos(s * 0.017, 0.14, 0.071), 0.0026)
  front.pin(c.iron, 0, 0.208, 0.061, 0.074, 0.049, 36)
  for (let k = -1; k <= 1; k++)
    m.box(c.rib, front.pos(0, 0.208 + k * 0.01, 0.074), [0.002, 0.003, k === 0 ? 0.061 : 0.038])
  for (let k = 0; k < 3; k++) {
    m.box(c.rib, front.pos(-0.16, -0.013 - k * 0.012, 0.071), [0.0015, 0.003, 0.081 - k * 0.012])
    m.box(c.rib, front.pos(0, -0.106 - k * 0.009, 0.071), [0.0015, 0.002, 0.067 - k * 0.009])
  }
  // The narrow retaining line across the lower edge in P33.
  run(
    m,
    c.iron,
    0.003,
    front.pos(0.259, -0.186, 0.045),
    front.pos(0.171, -0.196, 0.067),
    front.pos(0, -0.204, 0.072),
    front.pos(-0.171, -0.196, 0.067),
    front.pos(-0.259, -0.186, 0.045),
  )
  m.round(c.casting, front.pos(0.06, -0.202, 0.073), [0.017, 0.028, 0.067], 0.005)
  // Stepped hinge cheek to starboard, interrupted knuckles and hinge pin.
  m.post(c.nickel, x + 0.061, y - 0.185, 0.311, 0.37, 0.012)
  for (let j = -2; j <= 2; j++) {
    m.post(j % 2 === 0 ? c.rib : c.enamel, x + 0.061, y + j * 0.069 - 0.032, 0.311, 0.064, 0.026)
  }
  for (const s of sides) {
    m.round(c.enamel, [x + 0.062, y + s * 0.08, 0.262], [0.036, 0.031, 0.112], 0.01)
    front.pin(c.casting, 0.22, s * 0.08, 0.078, 0.09, 0.014, 6)
    m.round(c.casing, [x - 0.051, y + s * 0.125, 0.358], [0.137, 0.054, 0.087])
    m.rod(
      c.enamel,
      [x + 0.039, y + s * 0.136, 0.318],
      [x - 0.084, y + s * 0.125, 0.489],
      0.032,
      0.047,
    )
  }
  m.round(c.casting, [x - 0.099, y, 0.457], [0.136, 0.311, 0.147], 0.026)
  m.round(c.rib, [x - 0.034, y, 0.451], [0.033, 0.214, 0.078])
  m.round(c.casting, [x + 0.041, y - 0.317, 0], [0.084, 0.088, 0.046])
  front.pin(c.brass, 0, -0.316, 0.073, 0.096, 0.016, 6)
  m.block(x - 0.95, 0, 2.23, 0.78)
}

function steering(m: Compartment) {
  // P33 upper right. Horizontal motor and reduction case hung from the crown.
  const h = y + 0.608
  m.round(c.casing, [x, h, 0], [0.354, 0.34, 0.376], 0.085)
  m.axial(c.rib, [x + 0.154, h, 0], 0.15, 0.094)
  m.rim(c.iron, [x + 0.202, h, 0], 0.128, 0.01)
  m.axial(c.casting, [x + 0.201, h, 0], 0.084, 0.037)
  for (let k = 0; k < 10; k++) {
    const a = (k * tau) / 10
    m.axial(c.nickel, [x + 0.205, h + 0.108 * Math.cos(a), 0.108 * Math.sin(a)], 0.011, 0.023)
  }
  const body = face(m, [x, h, 0], 0)
  body.pin(c.sage, 0, 0, 0.167, 0.877, 0.159, 48)
  for (const d of [0.193, 0.261, 0.764, 0.859]) body.pin(c.casting, 0, 0, d, d + 0.031, 0.176, 40)
  for (let i = 0; i < 28; i++) {
    const a = (i * tau) / 28
    body.pin(c.sage, 0.157 * Math.sin(a), 0.157 * Math.cos(a), 0.29, 0.765, 0.009)
  }
  m.round(c.casting, [x + 0.158, h, -0.526], [0.084, 0.165, 0.233])
  m.round(c.black, [x + 0.201, h, -0.526], [0.006, 0.067, 0.13])
  for (const z of [0, -0.71]) {
    m.round(c.iron, [x, h + 0.168, z], [0.403, 0.051, 0.123])
    for (const s of sides) {
      const a = x + s * 0.146
      m.post(c.rubber, a, h + 0.191, z, 0.056, 0.046)
      const { centerY, radius } = pressureSection(a)!
      const roof = centerY + Math.sqrt((radius - 0.043) ** 2 - z * z)
      m.post(c.casting, a, h + 0.247, z, roof - h - 0.247, 0.027)
      m.post(c.iron, a, roof - 0.052, z, 0.052, 0.043)
      // Carry the hangers back to the nearest pressure frame.
      m.axial(c.casting, [x + s * 0.07, roof - 0.036, z], 0.029, 0.173)
    }
  }
  run(
    m,
    c.insulation,
    0.024,
    [x + 0.147, h, -0.622],
    [x + 0.147, h, -1.06],
    [x + 0.147, y, -1.06],
    [x + 0.147, y, -1.352],
    [x + 0.569, y, -1.352],
    [x + 0.569, y, -1.127],
  )
}

export function sternFlat(m: Compartment, sole: number) {
  sternDoor(m)
  steering(m)
  returns(m, sole)
  for (const a of [x - 0.22, x - 0.918]) {
    m.rim(c.casting, [a, y, 0], 0.348, 0.029)
    m.round(c.iron, [a, sole + 0.051, 0], [0.252, 0.102, 0.718])
    m.round(c.rib, [a, sole + 0.817, 0], [0.218, 0.35, 0.499], 0.033)
    m.round(c.casing, [a, sole + 0.428, 0], [0.188, 0.659, 0.333], 0.027)
    m.round(c.iron, [a, sole + 0.646, 0], [0.243, 0.048, 0.566], 0.014)
    for (const s of sides) {
      m.round(c.rib, [a + 0.087, sole + 0.359, s * 0.143], [0.045, 0.518, 0.042], 0.009)
      for (const k of sides)
        m.axial(c.iron, [a + 0.115, sole + 0.81 + k * 0.102, s * 0.182], 0.021, 0.028)
    }

    for (const s of sides) {
      m.rod(c.casting, [a, sole + 0.081, s * 0.308], [a, y - 0.251, s * 0.251], 0.045)
      m.post(c.nickel, a, sole + 0.099, s * 0.312, 0.026, 0.025, 0.025, 6)
    }
  }
}

// A folded work cloth over a short rail, with unequal tails on the two sides.
function cloth(m: Compartment, a: number, h: number, z: number) {
  const g = new T.PlaneGeometry(1, 1, 28, 38),
    p = g.attributes.position
  for (let j = 0; j < p.count; j++) {
    const u = p.getX(j),
      v = p.getY(j) + 0.5
    const turn = Math.min(Math.PI, Math.max(0, ((v - 0.35) * Math.PI) / 0.16))
    const drop = Math.max(0, 0.35 - v, v - 0.51)
    const fold = drop * (0.034 * Math.sin(24 * u + v * 3) + 0.018 * Math.sin(46 * u))
    p.setXYZ(
      j,
      0.235 * u + drop * 0.041 * Math.sin(6 * u),
      0.033 * Math.sin(turn) - drop * (0.64 + u * 0.063 + 0.017 * Math.sin(15 * u)),
      (0.034 + fold + drop * 0.049) * Math.cos(turn),
    )
  }
  g.computeVertexNormals()
  m.add(c.canvas, g, [a, h, z])
}

function stowage(m: Compartment, sole: number, s: number) {
  const a = -21.961,
    z = s * 0.841
  m.block(a, z, 0.762, 0.568)
  const top = sole + 0.794
  // Lipped lockers behind the two compressor foundations.
  m.round(c.casing, [a, sole + 0.388, z], [0.725, 0.776, 0.524])
  m.round(c.oak, [a, top - 0.012, z], [0.739, 0.027, 0.533], 0.008)
  for (const k of sides) {
    m.box(c.trim, [a, top + 0.026, z + k * 0.257], [0.734, 0.057, 0.019])
    m.box(c.trim, [a + k * 0.358, top + 0.026, z], [0.019, 0.057, 0.496])
  }
  for (let k = 0; k < 3; k++) {
    const h = sole + 0.15 + k * 0.228
    m.round(c.sage, [a, h, s * 0.579], [0.664, 0.208, 0.033])
    m.round(c.black, [a, h, s * 0.56], [0.159, 0.065, 0.009])
    run(
      m,
      c.nickel,
      0.009,
      [a - 0.055, h, s * 0.56],
      [a - 0.055, h, s * 0.531],
      [a + 0.055, h, s * 0.531],
      [a + 0.055, h, s * 0.56],
    )
  }
  if (s > 0) {
    bag(m, a, top, z - 0.054, 0)
  } else {
    // Tools in a low tray, kept behind the fiddle.
    const b = a - 0.166
    m.round(c.leather, [b, top + 0.048, z], [0.246, 0.094, 0.267], 0.032)
    m.round(c.wool, [b, top + 0.081, z], [0.253, 0.037, 0.268], 0.017)
    m.round(c.leather, [b, top + 0.069, z + 0.115], [0.059, 0.089, 0.042])
    m.rod(c.brass, [b, top + 0.061, z + 0.134], [b, top + 0.061, z + 0.141], 0.012)
  }
  if (s < 0) {
    // An enamel mug and a small oil can secured in their own keeper.
    const b = a + 0.127
    m.post(c.navy, b, top, z + 0.066, 0.011, 0.055)
    m.post(c.enamel, b, top + 0.009, z + 0.066, 0.112, 0.056, 0.06, 32)
    m.post(c.leather, b, top + 0.12, z + 0.066, 0.002, 0.053, 0.053, 32)
    m.ring(c.navy, [b, top + 0.123, z + 0.066], 0.058, 0.005)
    m.add(c.enamel, new T.TorusGeometry(0.034, 0.006, 8, 28), [b + 0.076, top + 0.064, z + 0.066])
    m.round(c.sage, [b, top + 0.074, z - 0.087], [0.139, 0.145, 0.079], 0.016)
    m.post(c.iron, b - 0.037, top + 0.145, z - 0.087, 0.021, 0.023)
    m.box(c.oak, [b, top + 0.039, z - 0.021], [0.239, 0.078, 0.011])
    for (const k of sides) m.box(c.trim, [b + k * 0.124, top + 0.037, z], [0.011, 0.074, 0.282])
  }
  // Armoured runs, clips and an outboard junction box on each side.
  for (let k = 0; k < 3; k++) {
    const h = sole + 1.001 + 0.058 * k
    const bend = -19.677 + 0.06 * k
    run(
      m,
      k === 1 ? c.casting : c.insulation,
      0.021,
      [a, h, s * 1.065],
      [a, h, s * 1.278],
      [bend, h, s * 1.359],
      [bend, sole + 0.5, s * 1.359],
      [bend, sole + 0.5, s * 1.18],
      [bend, sole + 0.173, s * 1.07],
    )
  }
  m.round(c.casing, [a, sole + 1.08, s * 1.074], [0.314, 0.47, 0.175])
  m.round(c.rib, [a, sole + 1.08, s * 0.984], [0.278, 0.418, 0.027])
  const cover = face(m, [a, sole + 1.08, s * 0.972], s > 0 ? 0 : Math.PI)
  m.round(c.iron, [a, sole + 1.133, s * 0.969], [0.15, 0.065, 0.012])
  for (const k of sides) {
    for (const u of sides) cover.pin(c.nickel, u * 0.107, k * 0.176, 0, 0.013, 0.011, 6)
    const section = pressureSection(a)!
    const mount = sole + 1.08 + k * 0.152
    m.rod(
      c.iron,
      [a, mount, s * 1.136],
      [a, mount, s * Math.sqrt((section.radius - 0.035) ** 2 - (mount - section.centerY) ** 2)],
      0.027,
    )
  }
}

// Main motor tandem cases, guarded equipment and the occupied work stations.
export function motorDetails(m: Compartment, sole: number, s: number) {
  stowage(m, sole, s)
  const side = s > 0 ? 0 : Math.PI
  for (const a of [-17.85, -16.51]) {
    const z = 0.981 * s
    for (const k of sides) {
      const b = a + 0.394 * k
      m.round(c.casting, [b, sole - 0.389, z], [0.178, 0.128, 0.842])
      for (const u of sides) {
        m.post(c.iron, b, sole - 0.328, z + u * 0.382, 0.033, 0.029, 0.029, 6)
        m.post(c.nickel, b, sole - 0.299, z + u * 0.382, 0.012, 0.017)
      }
      // Curved end bands and inspection cover catches.
      m.rim(c.iron, [b, sole + 0.011, z], 0.464, 0.012)
      const panel = face(m, [a + 0.247 * k, sole + 0.193, s * 0.497], side)
      panel.pin(c.casting, 0, 0, 0, 0.014, 0.044, 20)
      panel.pin(c.nickel, 0, 0, 0.014, 0.028, 0.028, 6)
    }
    for (const u of [-0.318, 0.318]) {
      m.round(c.casing, [a + u, sole + 0.443, s * 0.826], [0.114, 0.093, 0.164])
      m.post(c.nickel, a + u, sole + 0.488, s * 0.826, 0.019, 0.028, 0.028, 6)
    }
  }
  for (const a of [-18.58, -17.398]) {
    for (let j = -2; j <= 2; j++) {
      const b = a + j * 0.219
      // Raised shields, recessed legends and worn ends of the insulating pulls.
      const f = face(m, [b, sole + 1.317, s * 0.519], side)
      f.pin(c.brass, 0, 0, 0.151, 0.159, 0.029, 20)
      for (const k of sides) {
        f.pin(c.iron, 0, k * 0.145, -0.051, -0.024, 0.013, 8)
        f.pin(c.rib, 0, k * 0.145, -0.024, -0.019, 0.008, 6)
      }
      for (let k = 0; k < 2; k++)
        m.box(
          c.rib,
          [b + 0.076, sole + 1.414 - 0.01 * k, s * 0.522],
          [0.039 - k * 0.015, 0.003, 0.004],
        )
    }
  }
  // Reinforce the exposed aft returns of the switchboards and bring down
  // the heavy leads behind them. Keep the drum faces enclosed.
  const end = face(m, [-19.275, sole + 1.352, s * 1.152], Math.PI / 2)
  m.round(c.rib, [-19.281, sole + 1.352, s * 1.152], [0.034, 0.548, 0.5])
  for (const k of sides)
    for (const u of sides) end.pin(c.iron, k * 0.211, u * 0.229, 0.019, 0.037, 0.013, 6)
  for (let k = 0; k < 4; k++) {
    const z = s * (0.977 + 0.106 * k)
    const a = -19.375 - 0.056 * k
    run(
      m,
      c.insulation,
      0.026,
      [-19.294, sole + 1.33, z],
      [a, sole + 1.33, z],
      [a, sole + 0.45, z],
      [a, sole + 0.135, s * 1.022],
    )
    end.pin(c.casting, z - s * 1.152, -0.022, 0.017, 0.057, 0.042, 8)
  }
  for (const a of [-19.17, -18.31, -17.21, -15.94]) {
    m.axial(c.rib, [a, sole + 0.833, s * 0.453], 0.033, 0.048)
  }
  // A work rag over the port rail, clear of the electrical controls.
  if (s < 0) cloth(m, -18.78, sole + 0.833, -0.453)
  for (const k of sides) {
    const a = -20.68 + k * 0.368
    m.round(c.casting, [a, sole + 0.283, s * 0.546], [0.696, 0.444, 0.044])
    m.round(c.sage, [a, sole + 0.283, s * 0.521], [0.623, 0.392, 0.025])
    for (const u of sides)
      for (const v of sides) {
        face(m, [a, sole + 0.283, s * 0.51], side).pin(
          c.iron,
          0.269 * u,
          0.158 * v,
          0,
          0.018,
          0.014,
          6,
        )
      }
  }
  if (s > 0) {
    // P31, small bore runs and service connections in front of the horizontal body.
    for (let j = 0; j < 4; j++) {
      const b = -20.971 + 0.194 * j
      const f = face(m, [b, sole + 0.948, 0.644])
      f.pin(c.casting, 0, 0, 0, 0.071, 0.062, 20)
      f.pin(c.brass, 0, 0, 0.07, 0.091, 0.042, 6)
      run(
        m,
        c.copper,
        0.012,
        [b, sole + 0.948, 0.554],
        [b, sole + 0.948, 0.514],
        [b, sole + 0.703, 0.514],
        [b, sole + 0.703, 0.671],
        [b, sole + 0.554, 0.671],
      )
      m.post(c.brass, b, sole + 0.829, 0.514, 0.037, 0.024, 0.024, 6)
    }
  } else {
    // P32 shows the wheel stowed against a pale circular cover.
    const f = face(m, [-20.37, sole + 0.963, -0.844], Math.PI)
    f.pin(c.sage, 0, 0, 0, 0.196, 0.314, 48)
    f.rim(c.casting, 0.199, 0.302, 0.016)
    f.pin(c.enamel, 0, 0, 0.196, 0.213, 0.283, 48)
    for (const a of [-21.04, -20.37]) {
      m.post(c.casting, a, sole + 1.333, -0.91, 0.062, 0.118, 0.093)
      for (let j = 0; j < 8; j++) {
        const angle = (j * tau) / 8
        m.post(
          c.iron,
          a + 0.226 * Math.sin(angle),
          sole + 1.331,
          -0.91 + 0.226 * Math.cos(angle),
          0.019,
          0.016,
          0.016,
          6,
        )
      }
    }
  }
}

// P33 and ONI II.B.6. The transmission recedes aft behind the suspended
// gearbox. The two service bundles return outboard of the access face.
function returns(m: Compartment, sole: number) {
  const h = y + 0.608
  m.axial(c.casing, [x - 1.11, h, 0], 0.064, 1.934)
  for (const [dx, col] of [
    [0.27, c.iron],
    [0.307, c.rubber],
    [0.344, c.iron],
  ]) {
    m.axial(col, [x - dx, h, 0], 0.116, 0.037)
  }
  for (const s of sides) {
    const z = s * 0.72
    const b = x - 0.33
    m.round(c.casting, [b, sole + 0.051, z], [0.355, 0.1, 0.323])
    if (s > 0) {
      m.post(c.casing, b, sole + 0.092, z, 0.91, 0.16, 0.16, 32)
      m.post(c.iron, b, sole + 0.988, z, 0.081, 0.189)
      for (const k of [0.24, 0.835]) m.ring(c.iron, [b, sole + k, z], 0.167, 0.017)
      m.post(c.sage, b, sole + 1.057, z, 0.428, 0.145, 0.145, 28)
      m.post(c.iron, b, sole + 1.478, z, 0.035, 0.16)
      m.post(c.rib, b, sole + 1.51, z, 0.094, 0.135, 0.088)
      for (const k of [-1, 1]) {
        const a = b + k * 0.084
        run(
          m,
          c.casting,
          0.038,
          [a, sole + 1.479, z],
          [a, sole + 1.713, z],
          [a, sole + 1.713, s * 0.438],
          [a, sole + 1.713, s * 0.13],
          [a, h, 0.018],
        )
      }
      const panel = face(m, [b + 0.141, sole + 1.286, z], -Math.PI / 2)
      panel.pin(c.casting, 0, 0, -0.042, 0.009, 0.078, 24)
      panel.dial(0.079, true)
      for (const k of [-1, 1]) {
        const v = s * (0.535 + 0.052 * k)
        run(
          m,
          k > 0 ? c.iron : c.copper,
          0.016,
          [b + 0.131, sole + 0.454 + k * 0.025, z],
          [x + 0.067, sole + 0.454 + k * 0.025, z],
          [x + 0.067, sole + 0.454 + k * 0.025, v],
          [x + 0.067, sole + 0.224 + k * 0.025, v],
          [x + 0.067, sole + 0.224 + k * 0.025, s * 0.095],
          [x - 0.154, sole + 0.224 + k * 0.025, s * 0.095],
        )
      }
    } else {
      // Stowed flexible line and keeper on the port return. Do not run
      // a loose hose across the floor or reproduce the open state of a station.
      m.round(c.casing, [b, sole + 0.401, z], [0.299, 0.629, 0.274])
      m.round(c.iron, [b, sole + 0.702, z], [0.327, 0.051, 0.311])

      m.rod(c.iron, [b - 0.133, sole + 1.414, -1.444], [b - 0.133, sole + 1.414, -0.703], 0.026)
      run(
        m,
        c.nickel,
        0.021,
        [b - 0.133, sole + 1.414, z],
        [b + 0.158, sole + 1.414, z],
        [b + 0.158, sole + 1.487, z],
      )
      for (let j = 0; j < 4; j++) {
        const loop = new T.TorusGeometry(0.237 - j * 0.004, 0.016, 8, 56)
          .scale(0.77, 1.19, 1)
          .rotateY(Math.PI / 2)
        m.add(c.insulation, loop, [b + 0.033 * j, sole + 1.173 + j * 0.005, z + 0.01 * Math.sin(j)])
      }
      run(
        m,
        c.insulation,
        0.016,
        [b + 0.098, sole + 1.181, z + 0.175],
        [b + 0.099, sole + 0.852, z + 0.175],
        [b + 0.099, sole + 0.852, z + 0.113],
        [b + 0.099, sole + 0.773, z + 0.113],
      )
      m.post(c.brass, b + 0.099, sole + 0.715, z + 0.113, 0.073, 0.026, 0.026, 8)
      for (const k of sides)
        m.round(c.leather, [b + 0.048, sole + 1.18, z + k * 0.179], [0.145, 0.047, 0.063], 0.014)
    }
    // Paired support straps along the visible compressor leads.
    for (const a of [-21.473, -20.768, -20.109]) {
      const d = 1.278 + ((a + 21.961) * 0.081) / 2.444
      m.round(c.rib, [a, sole + 1.059, s * d], [0.046, 0.194, 0.055], 0.009)
      const section = pressureSection(a)!
      const stop = Math.sqrt((section.radius - 0.037) ** 2 - (sole + 1.059 - section.centerY) ** 2)
      m.rod(c.iron, [a, sole + 1.059, s * d], [a, sole + 1.059, s * stop], 0.021)
    }
  }
}
