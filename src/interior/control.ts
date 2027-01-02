import { controllers, manifolds } from './instruments.ts'
import { navigation, pumpFlat } from './central.ts'
import { face, run } from './fittings.ts'
import { enclosedTower } from './enclosedTower.ts'
import { instruments } from '../config/dimensions.ts'
import { Compartment, c } from './Compartment.ts'
import { floor } from './layout.ts'

function station(m: Compartment, x: number, y: number, top: number, r: number) {
  m.post(c.casting, x, y, 0, top - y, r, r, 56)
  m.post(c.iron, x, y + 1.186, 0, 0.331, r + 0.035, r + 0.022, 56)
  m.post(c.sage, x, y + 0.276, 0, 0.609, r + 0.032, r + 0.017, 48)
  for (const h of [0.312, 0.867, 1.179, 1.528]) m.ring(c.iron, [x, y + h, 0], r + 0.023, 0.012)
  for (const h of [1.274, 1.455])
    for (const u of [-0.117, 0.117])
      face(m, [x + u, y + h, -r - 0.097]).pin(c.nickel, 0, 0, -0.012, 0.009, 0.009, 6)
  for (const h of [0.15, 1.05, 1.61]) m.post(c.nickel, x, y + h, 0, 0.058, r + 0.025)
  m.round(c.iron, [x, y + 1.359, -r], [0.303, 0.31, 0.194])
  m.rod(c.brass, [x, y + 1.39, -r - 0.09], [x, y + 1.39, -r - 0.13], 0.057)
  m.rod(c.black, [x, y + 1.39, -r - 0.129], [x, y + 1.39, -r - 0.18], 0.04, 0.056)
  for (const h of [0.96, 1.65]) m.ring(c.brass, [x, y + h, 0], r + 0.011, 0.013)
  for (const a of [-1, 1]) {
    m.post(c.nickel, x + a * (r + 0.022), y + 0.15, 0, 0.89, 0.018)
    m.rod(
      c.nickel,
      [x + a * 0.094, y + 1.48, -r - 0.094],
      [x + a * 0.094, y + 1.48, -r - 0.107],
      0.016,
    )
    run(
      m,
      c.insulation,
      0.016,
      [x + a * 0.109, y + 1.26, -r - 0.075],
      [x + a * 0.138, y + 1.04, -r - 0.091],
      [x + a * 0.12, y + 0.87, -r * 0.58],
    )
  }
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
  // Search head grips and housing fasteners. Stagger cable clamps
  // around the stationary guide rather than crossing the ocular.
  for (const side of [-1, 1]) {
    const u = search + side * 0.23
    for (const h of [1.112, 1.242]) m.post(c.brass, u, y + h, -0.197, 0.009, 0.026)
    run(
      m,
      c.insulation,
      0.012,
      [search + side * 0.091, y + 1.45, -0.162],
      [search + side * 0.159, y + 1.592, -0.162],
      [search + side * 0.159, y + 1.86, -0.041],
      [search + side * 0.106, y + 1.919, -0.041],
    )
  }
  for (const h of [1.734, 1.797, 1.857]) m.ring(c.rib, [search, y + h, 0], 0.128, 0.006)
  // P17: floor gland, seals, fixed housing and upper sleeve.
  for (const [x, r] of [
    [search, 0.126],
    [attack, 0.39],
  ]) {
    const foot = r + 0.056
    m.post(c.casting, x, y, 0, 0.071, foot, foot - 0.016, 48)
    m.ring(c.iron, [x, y + 0.08, 0], foot - 0.032, 0.012)
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6
      m.post(
        c.nickel,
        x + (foot - 0.013) * Math.cos(a),
        y + 0.048,
        (foot - 0.013) * Math.sin(a),
        0.033,
        0.011,
        0.011,
        6,
      )
    }
    m.post(c.casting, x, 0.292, 0, 0.137, r + 0.039, r + 0.077, 48)
    m.ring(c.brass, [x, 0.299, 0], r + 0.032, 0.012)
  }
  for (const s of [-1, 1]) {
    m.post(c.iron, attack + 0.261, y + 0.05, s * 0.315, 1.971, 0.036)
    for (const h of [0.135, 0.702, 1.776])
      m.post(c.nickel, attack + 0.261, y + h, s * 0.315, 0.046, 0.052)
  }
  m.round(c.casting, [attack - 0.375, y + 0.878, -0.087], [0.14, 0.807, 0.24])
  for (const h of [0.64, 0.923, 1.164])
    face(m, [attack - 0.437, y + h, -0.09], Math.PI / 2).dial(0.069)
  m.block(attack - 0.384, -0.09, 0.219, 0.259)
  m.block(search, -0.073, 0.5, 0.478)
  m.post(c.sage, attack, y, 0, 2.417, 0.39, 0.39, 40)
  for (const h of [0.22, 1.51, 2.04]) m.post(c.iron, attack, y + h, 0, 0.054, 0.406)
  m.block(attack, 0, 0.84, 0.84)
  for (const h of [0.24, 1.53, 2.06]) {
    for (let i = 0; i < 20; i++) {
      const a = (i * Math.PI) / 10
      m.rod(
        c.iron,
        [attack + 0.4 * Math.cos(a), y + h, 0.4 * Math.sin(a)],
        [attack + 0.428 * Math.cos(a), y + h, 0.428 * Math.sin(a)],
        0.014,
        0.014,
        6,
      )
    }
  }
  // Manual B.IX and P20, two banks of five unlit lenses.
  for (const h of [1.42, 1.59]) {
    m.round(c.iron, [attack + 0.155, y + h, 0.357], [0.45, 0.155, 0.114])
    for (let i = -2; i <= 2; i++) {
      const x = attack + 0.155 + i * 0.082
      m.rod(c.brass, [x, y + h, 0.413], [x, y + h, 0.43], 0.031)
      m.rod(c.glass, [x, y + h, 0.43], [x, y + h, 0.436], 0.023)
    }
  }
  m.block(1.66, 0.381, 0.46, 0.114)
  enclosedTower(m)
  controllers(m, y)
  manifolds(m, y)
  pumpFlat(m, y)
  navigation(m, y)
  // Longitudinal vent linkage and parallel air lines. Stand off the ducts
  // and return each line into a terminal box rather than a loose pipe end.
  for (const side of [-1, 1]) {
    for (const x of [-1.303, 5.031]) {
      m.round(c.rib, [x, -0.195, side * 0.737], [0.144, 0.196, 0.303])
    }
    for (let i = 0; i < 4; i++) {
      const z = side * (0.644 + i * 0.062)
      m.axial(
        i === 0 ? c.sage : i === 3 ? c.copper : c.casing,
        [1.864, -0.195, z],
        i === 0 ? 0.031 : 0.017,
        6.268,
      )
    }
    for (const x of [-0.793, 0.61, 1.927, 3.598, 4.733]) {
      m.box(c.iron, [x, -0.236, side * 0.737], [0.039, 0.022, 0.301])
      m.rod(c.rib, [x, -0.234, side * 0.88], [x, -0.109, side * 0.84], 0.015)
      m.axial(c.nickel, [x, -0.195, side * 0.644], 0.039, 0.046)
    }
  }
  // Photographs 17 and 22, wheels and junction boxes flanking round doors.
  for (const [x, sign] of [
    [-1.65, 1],
    [5.4, -1],
  ]) {
    const end = face(m, [x, -0.547, 0.656], (-sign * Math.PI) / 2)
    end.pin(c.casing, 0, 0, sign > 0 ? -0.056 : -0.118, 0.071, 0.068)
    end.wheel(0.177, 0.155)
    // Keep the instrument face fixed and fit the back to the shallower return at frame 39.
    const depth = sign > 0 ? 0.129 : 0.174
    m.round(c.sage, [x + sign * (0.128 - depth / 2), -1.125, 0.768], [depth, 0.432, 0.462])
    m.round(c.casing, [x + sign * 0.133, -1.125, 0.768], [0.024, 0.381, 0.414])
    for (const z of [0.679, 0.854])
      face(m, [x + sign * 0.14, -1.118, z], (-sign * Math.PI) / 2).dial(0.067)
    for (let k = 0; k < 3; k++) {
      const z = 0.666 + 0.095 * k
      run(
        m,
        c.insulation,
        0.016,
        [x + sign * 0.083, -1.325, z],
        [x + sign * 0.083, -1.562, z],
        [x + sign * 0.083, -1.562, 1.148],
        [x + sign * 0.083, y, 1.148],
      )
    }
    const valve = face(m, [x, -0.484, -1.01], (-sign * Math.PI) / 2)
    valve.pin(c.casting, 0, 0, sign > 0 ? -0.061 : -0.125, 0.018, 0.057)
    valve.wheel(0.162, 0.128)
  }
}
