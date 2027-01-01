import { controllers, manifolds } from './instruments.ts'
import { navigation, pumpFlat } from './central.ts'
import { face, run } from './fittings.ts'
import { instruments, passage } from '../config/dimensions.ts'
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
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 3; i++)
      run(
        m,
        i === 1 ? c.insulation : c.copper,
        0.011,
        [1.48, 1.49 + i * 0.055, sign * 0.186],
        [1.2 - i * 0.043, 1.49 + i * 0.055, sign * 0.22],
        [1.2 - i * 0.043, 2.51 + i * 0.051, sign * 0.22],
        [1.48, 2.51 + i * 0.051, sign * 0.191],
      )
    m.axial(c.nickel, [1.87, 0.986, sign * 0.123], 0.026, 0.43)
    m.post(c.iron, 1.716, 0.879, sign * 0.123, 0.262, 0.03)
  }
  for (const z of [-0.098, 0.158]) m.post(c.iron, 2.107, 1.026, z, 0.192, 0.014)
  m.round(c.leather, [2.115, 1.205, 0.03], [0.042, 0.244, 0.288])
  m.round(c.iron, [1.682, 0.791, 0], [0.32, 0.069, 0.282])
  for (const z of [-0.145, 0.145]) {
    face(m, [3.067, 2.166, z], Math.PI / 2).dial(0.072)
    run(m, c.copper, 0.017, [3.194, 2.17, z], [3.194, 2.47, z], [3.27, 2.47, z], [3.27, 3.02, z])
  }
  station(m, attack, passage.towerFloor, 3.06, 0.206)
  m.post(c.iron, attack, 0.623, 0, 0.185, 0.278, 0.249, 48)
  m.post(c.sage, attack, 2.81, 0, 0.233, 0.222, 0.284, 48)
  // Wall-side conduits bend around the elliptical back of the tower.
  for (const s of [-1, 1]) {
    for (const h of [1.104, 2.592]) {
      run(
        m,
        c.rib,
        0.03,
        [1.01, h, s * 0.445],
        [1.466, h, s * 0.668],
        [2.031, h, s * 0.772],
        [2.612, h, s * 0.704],
        [3.072, h, s * 0.484],
        [3.144, h, s * 0.288],
      )
      for (const u of [1.52, 2.62]) m.rod(c.iron, [u, h, s * 0.676], [u, h, s * 0.816], 0.02)
    }
    m.round(c.casting, [1.243, 1.859, s * 0.453], [0.234, 0.537, 0.123])
    for (const h of [1.728, 1.951]) face(m, [1.352, h, s * 0.453], -Math.PI / 2).dial(0.059)
    run(
      m,
      c.insulation,
      0.017,
      [1.209, 1.672, s * 0.447],
      [1.209, 1.409, s * 0.447],
      [1.123, 1.409, s * 0.447],
      [1.123, 1.11, s * 0.521],
    )
  }
  m.block(attack, -0.064, 0.464, 0.563, 'tower')
  m.round(c.sage, [3.209, 1.86, 0], [0.295, 0.781, 0.606])
  m.block(3.209, 0, 0.366, 0.606, 'tower')
  for (const z of [-0.137, 0.137]) {
    face(m, [3.062, 1.966, z], Math.PI / 2).dial(0.111, true)
  }
  // Forward tower panel, instrument leads along the clear side of the hatch.
  for (const z of [-0.183, 0.183]) {
    face(m, [3.067, 1.748, z], Math.PI / 2).wheel(0.075, 0.087)
    run(
      m,
      c.insulation,
      0.019,
      [3.154, 1.662, z],
      [3.154, 1.304, z],
      [3.38, 1.304, z],
      [3.38, 0.617, z],
    )
  }
  for (const h of [1.38, 2.44]) {
    m.ring(c.nickel, [1.5, h, 0], 0.221, 0.012)
  }
  m.round(c.leather, [1.99, 1.07, 0.03], [0.26, 0.09, 0.304])
  m.post(c.iron, 1.99, passage.towerFloor, 0.03, 0.44, 0.073)
  m.block(1.99, 0.03, 0.26, 0.304, 'tower')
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
    end.pin(c.casing, 0, 0, -0.118, 0.071, 0.068)
    end.wheel(0.177, 0.155)
    m.round(c.sage, [x + sign * 0.041, -1.125, 0.768], [0.174, 0.432, 0.462])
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
    valve.pin(c.casting, 0, 0, -0.125, 0.018, 0.057)
    valve.wheel(0.162, 0.128)
  }
}
