import { face, handle, run } from './fittings.ts'
import { instruments, passage } from '../config/dimensions.ts'
import { Compartment, c } from './Compartment.ts'
import { floor } from './layout.ts'

function station(m: Compartment, x: number, y: number, top: number, r: number) {
  m.post(c.casing, x, y, 0, top - y, r, r, 32)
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
  m.block(search, -0.073, 0.38, 0.44)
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
        [1.48, 1.49 + i * 0.055, sign * 0.191],
        [1.2, 1.49 + i * 0.055, sign * 0.22],
        [1.2, 2.51 + i * 0.051, sign * 0.22],
        [1.48, 2.51 + i * 0.051, sign * 0.191],
      )
    m.axial(c.nickel, [1.87, 0.986, sign * 0.123], 0.026, 0.43)
    m.post(c.iron, 1.716, 0.879, sign * 0.123, 0.262, 0.03)
  }
  m.round(c.leather, [2.115, 1.205, 0.03], [0.042, 0.244, 0.288])
  m.round(c.iron, [1.682, 0.791, 0], [0.32, 0.069, 0.282])
  for (const z of [-0.145, 0.145]) {
    face(m, [3.067, 2.166, z], Math.PI / 2).dial(0.072)
    run(m, c.copper, 0.017, [3.194, 2.17, z], [3.194, 2.47, z], [3.27, 2.47, z], [3.27, 3.02, z])
  }
  station(m, attack, passage.towerFloor, 3.06, 0.206)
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
  // Starboard control faces and two prominent wheel silhouettes, ONI 19.
  for (let i = 0; i < 4; i++) {
    const x = 0.405 + 1.24 * i
    m.block(x, 1.428, 1.24, 0.748)
    m.round(c.casing, [x, y + 0.51, 1.45], [1.211, 1.02, 0.7])
    m.round(c.rib, [x, y + 1.31, 1.32], [1.2, 0.736, 0.35])
    m.round(c.enamel, [x, y + 1.31, 1.13], [1.132, 0.673, 0.047])
    if (i < 2) {
      // Midships air and drain manifold silhouettes, P20 and P21.
      for (const h of [0.49, 0.85, 1.19]) {
        m.axial(c.casing, [x, y + h, 1.015], 0.058, 1.151)
        for (const a of [-1, 1])
          m.rod(c.casing, [x + a * 0.558, y + h, 1.015], [x + a * 0.558, y + h, 1.19], 0.058)
        for (const dx of [-0.4, -0.135, 0.135, 0.4]) {
          const u = x + dx
          m.post(c.brass, u, y + h - 0.09, 1.015, 0.19, 0.044)
          face(m, [u, y + h, 1.02]).wheel(0.083, 0.119, h === 0.85 ? c.red : c.iron)
          run(
            m,
            c.copper,
            0.015,
            [u, y + h - 0.085, 1.015],
            [u, y + h - 0.153, 1.015],
            [u, y + h - 0.153, 1.184],
          )
        }
      }
      for (const dx of [-0.37, 0, 0.37]) face(m, [x + dx, y + 1.495, 1.109]).dial(0.099)
      m.block(x, 1, 1.16, 0.282)
    } else {
      for (const [dx, h, r] of [
        [-0.363, 1.424, 0.174],
        [0.358, 1.502, 0.094],
        [0.338, 1.273, 0.114],
        [-0.363, 1.118, 0.102],
      ]) {
        face(m, [x + dx, y + h, 1.11]).dial(r)
      }
      for (const dx of [-0.094, 0.094]) {
        m.round(c.iron, [x + dx, y + 1.39, 1.066], [0.126, 0.54, 0.093])
        m.box(c.face, [x + dx, y + 1.39, 1.016], [0.091, 0.486, 0.015])
        m.box(c.red, [x + dx, y + 1.33, 1.005], [0.014, 0.324, 0.008])
        for (let j = 0; j < 16; j++)
          m.box(c.black, [x + dx - 0.026, y + 1.18 + j * 0.028, 1.006], [0.019, 0.006, 0.008])
      }
      face(m, [x, y + 0.897, 1.116]).wheel(0.258, 0.161)
      m.block(x, 0.99, 0.62, 0.198)
      for (const a of [-1, 1]) {
        run(
          m,
          c.copper,
          0.018,
          [x + a * 0.393, y + 0.97, 1.109],
          [x + a * 0.393, y + 0.586, 1.016],
          [x + a * 0.196, y + 0.586, 1.016],
          [x + a * 0.196, y + 0.106, 1.016],
          [x + a * 0.196, y + 0.106, 1.2],
        )
        m.round(c.iron, [x + a * 0.362, y + 0.315, 1.089], [0.254, 0.327, 0.035])
        handle(m, x + a * 0.362, y + 0.35, 1.078, -1)
      }
    }
    for (const dx of [-0.522, 0.522]) {
      m.post(c.nickel, x + dx, y + 1.63, 1.15, 0.198, 0.021)
      for (const h of [1.045, 1.588])
        face(m, [x + dx, y + h, 1.11]).pin(c.iron, 0, 0, -0.01, 0.018, 0.012, 6)
    }
  }
  for (const s of [-1, 1]) {
    for (const [h, z, r] of [
      [-0.134, 0.917, 0.052],
      [0.009, 0.764, 0.037],
      [0.063, 0.624, 0.026],
    ]) {
      m.axial(s === 1 ? c.casing : c.copper, [1.99, h, s * z], r, 6.604)
      for (const x of [-0.81, 0.41, 1.63, 2.85, 4.07]) {
        m.rod(c.rib, [x, h, s * z], [x, 0.218, s * 0.725], 0.019)
        m.axial(c.nickel, [x, h, s * z], r + 0.012, 0.045)
      }
    }
  }
  const f = face(m, [5.429, -0.415, 0.429], Math.PI / 2)
  f.dial(0.157, true)
  face(m, [5.428, -0.456, -0.99], Math.PI / 2).wheel(0.213, 0.111)
  // Port chart drawers, rolled sheets, parallel rule and raised fiddles.
  for (let k = 0; k < 3; k++) {
    const x = 1.951 + k * 0.78
    for (const h of [0.241, 0.54, 0.747]) {
      m.round(c.oak, [x, y + h, -1.067], [0.756, 0.166, 0.044])
      handle(m, x, y + h, -1.045, 1)
    }
  }
  m.box(c.trim, [2.736, y + 0.963, -1.716], [2.553, 0.056, 0.029])
  for (let i = 0; i < 3; i++)
    m.box(c.trim, [2.64, y + 0.955, -1.33 + i * 0.067], [0.452, 0.009, 0.023], -0.143)
  for (const x of [1.736, 3.498])
    m.rod(c.linen, [x, y + 0.979, -1.584], [x, y + 0.979, -1.092], 0.035)
  // Port chart surface and aft pump volumes.
  m.block(2.736, -1.39, 2.56, 0.73)
  m.round(c.casing, [2.736, y + 0.443, -1.39], [2.45, 0.86, 0.622])
  m.round(c.oak, [2.736, y + 0.904, -1.39], [2.56, 0.078, 0.73])
  m.box(c.linen, [2.575, y + 0.946, -1.32], [1.1, 0.008, 0.526], 0.064)
  for (const s of [-1, 1]) {
    m.block(-0.688, s * 1.29, 0.682, 0.691)
    m.post(c.casing, -0.688, y, s * 1.29, 0.872, 0.34)
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8
      m.post(
        c.casing,
        -0.688 + 0.253 * Math.cos(a),
        y + 0.922,
        s * 1.29 + 0.253 * Math.sin(a),
        0.482,
        0.016,
      )
    }
    face(m, [-0.688, y + 0.61, s * 0.974], s === 1 ? 0 : Math.PI).wheel(0.131, 0.107)
    m.block(-0.688, s * 1.22, 0.68, 0.781)
    m.post(c.iron, -0.688, y + 0.87, s * 1.29, 0.605, 0.252)
    m.post(c.nickel, -0.688, y + 1.43, s * 1.29, 0.086, 0.264)
  }
}
