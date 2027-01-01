import { instruments, passage, boat, towerRadii } from '../config/dimensions.ts'
import { c, Compartment } from './Compartment.ts'
import { face, run } from './fittings.ts'

const deck = passage.towerFloor
const roof = boat.bridge.platform - towerRadii.roof
const sides = [-1, 1]

// P7–8. Pose the fixed eye facing the aft-looking observer, with the seat
// and foot cranks carried by the casing. Only the existing optics move.
function observer(m: Compartment) {
  const x = instruments.attack.x
  m.post(c.rib, x, deck, 0, roof - deck, 0.217, 0.217, 56)
  for (const [y, h, r, end, col] of [
    [deck, 0.075, 0.314, 0.314, c.iron],
    [0.695, 0.15, 0.28, 0.228, c.sage],
    [0.87, 0.19, 0.245, 0.245, c.iron],
    [1.07, 0.31, 0.247, 0.261, c.sage],
    [1.38, 0.78, 0.265, 0.265, c.casing],
    [2.16, 0.095, 0.28, 0.28, c.black],
    [2.255, 0.13, 0.268, 0.268, c.sage],
    [2.72, 0.213, 0.229, 0.286, c.rib],
    [2.933, roof - 2.933, 0.299, 0.299, c.iron],
  ])
    m.post(col, x, y, 0, h, r, end, 56)
  for (const y of [0.69, 1.051, 1.38, 2.16, 2.38, 2.93])
    m.ring(c.iron, [x, y, 0], y === 0.69 || y > 2.9 ? 0.295 : y < 1.2 ? 0.24 : 0.268, 0.012)
  for (let i = 0; i < 72; i++) {
    const a = (i * Math.PI) / 36,
      dx = Math.cos(a),
      dz = Math.sin(a)
    const h = i % 6 === 0 ? 0.052 : 0.024
    m.post(c.chalk, x + 0.28 * dx, 2.178, 0.28 * dz, h, 0.002)
    if (i % 6 === 0)
      for (const y of [0.694, 2.923])
        m.post(c.nickel, x + 0.295 * dx, y, 0.295 * dz, 0.015, 0.01, 0.01, 6)
  }
  m.round(c.brass, [x + 0.28, 2.249, 0], [0.023, 0.069, 0.017], 0.003)
  const eye = 1.91
  m.round(c.iron, [x + 0.248, 1.81, 0], [0.114, 0.496, 0.254], 0.033)
  const view = face(m, [x + 0.302, eye, 0], -Math.PI / 2)
  for (const [start, end, r, col] of [
    [0, 0.022, 0.079, c.iron],
    [0.022, 0.06, 0.048, c.brass],
    [0.06, 0.086, 0.043, c.black],
    [0.086, 0.088, 0.031, c.glass],
  ])
    view.pin(col, 0, 0, start, end, r, 32)
  view.rim(c.rubber, 0.09, 0.044, 0.013)
  for (const s of sides) {
    for (const v of [-0.297, 0.107]) view.pin(c.nickel, s * 0.088, v, 0, 0.009, 0.008, 6)
    // Tubes clipped to the cheeks and the lower control boxes.
    m.round(c.black, [x + 0.185, 1.549, s * 0.203], [0.136, 0.151, 0.098])
    for (let i = 0; i < 4; i++) {
      const u = x + 0.039 + 0.022 * i
      run(
        m,
        i === 2 ? c.copper : c.nickel,
        0.006,
        [x + 0.209, 1.58, s * 0.237],
        [u, 1.58, s * 0.267],
        [u, 1.78, s * 0.267],
        [u + 0.078, 1.864, s * 0.251],
        [u + 0.078, 2.015, s * 0.246],
        [x + 0.135, 2.108, s * 0.207],
      )
    }
    for (const y of [1.67, 1.966])
      m.rod(
        c.iron,
        [x + (y < 1.8 ? 0.023 : 0.09), y, s * 0.264],
        [x + (y < 1.8 ? 0.129 : 0.206), y, s * 0.251],
        0.012,
      )
    m.rod(c.iron, [x + 0.215, 1.55, s * 0.205], [x + 0.345, 1.55, s * 0.191], 0.017)
    m.post(c.rubber, x + 0.345, 1.495, s * 0.191, 0.153, 0.024)
    m.post(c.nickel, x + 0.345, 1.64, s * 0.191, 0.012, 0.025)
    // Seat rails and paired foot pads stay aft of the hatch landing.
    m.axial(c.iron, [x + 0.339, 1.016, s * 0.107], 0.022, 0.34)
    m.post(c.nickel, x + 0.483, 1.016, s * 0.107, 0.084, 0.014)
    m.rod(c.iron, [x + 0.199, 0.956, s * 0.113], [x + 0.263, 0.816, s * 0.132], 0.018)
    m.round(c.rubber, [x + 0.268, 0.811, s * 0.132], [0.143, 0.032, 0.102], 0.008)
    for (let i = -2; i <= 2; i++)
      m.rod(
        c.iron,
        [x + 0.268 + i * 0.023, 0.828, s * 0.132 - 0.045],
        [x + 0.268 + i * 0.023, 0.828, s * 0.132 + 0.045],
        0.004,
      )
  }
  face(m, [x + 0.114, 1.427, -0.218]).wheel(0.103, 0.106)
  m.round(c.casting, [x + 0.461, 1.092, 0], [0.252, 0.041, 0.334], 0.012)
  m.round(c.leather, [x + 0.461, 1.146, 0], [0.26, 0.083, 0.352], 0.036)
  for (const s of sides)
    m.rod(c.nickel, [x + 0.566, 1.084, s * 0.125], [x + 0.595, 1.334, s * 0.125], 0.012)
  m.round(c.leather, [x + 0.59, 1.339, 0], [0.056, 0.172, 0.317])
  m.block(x, 0, 0.57, 0.622, 'tower')
  m.block(x + 0.45, 0, 0.336, 0.38, 'tower')
}

// P9. Two rows facing aft. White enamel faces, recessed steering keys
// and exposed leads. Instrument assignments and readings are illustrative.
function forwardPanel(m: Compartment) {
  m.round(c.sage, [3.212, 1.94, 0], [0.227, 1.159, 0.655], 0.037)
  m.round(c.rib, [3.098, 1.94, 0], [0.03, 1.096, 0.614], 0.012)
  m.block(3.18, 0, 0.41, 0.67, 'tower')
  for (const s of sides) {
    for (const h of [1.499, 2.383]) m.axial(c.casing, [3.385, h, s * 0.196], 0.013, 0.145)
    for (const h of [1.423, 1.911, 2.449]) m.axial(c.nickel, [3.079, h, s * 0.273], 0.011, 0.023)
    for (const y of [1.929, 2.287]) {
      const z = s * 0.152
      m.axial(c.casting, [3.037, y, z], 0.126, 0.099)
      face(m, [2.99, y, z], Math.PI / 2).dial(0.111, y > 2)
      run(m, c.insulation, 0.013, [3.04, y - 0.095, z], [3.04, y - 0.147, z], [3.108, y - 0.147, z])
    }
    m.round(c.iron, [3.063, 1.598, s * 0.154], [0.076, 0.191, 0.207])
    const key = face(m, [3.026, 1.598, s * 0.154], Math.PI / 2)
    key.pin(c.black, 0, 0, 0, 0.025, 0.062, 24)
    key.pin(c.casing, 0, 0, 0.025, 0.047, 0.046, 24)
    key.rim(c.nickel, 0.026, 0.054, 0.004)
    for (let i = 0; i < 3; i++) {
      const z = s * (0.072 + i * 0.048)
      run(
        m,
        i === 0 ? c.copper : c.insulation,
        0.014,
        [3.177, 1.4, z],
        [3.177, 1.25 - i * 0.059, z],
        [3.306, 1.25 - i * 0.059, z],
        [3.306, deck, z],
      )
      m.post(c.iron, 3.306, deck, z, 0.05, 0.023)
    }
    m.post(c.sage, 3.221, 2.492, s * 0.204, roof - 2.492, 0.027)
    for (const y of [2.55, 2.972]) m.post(c.iron, 3.221, y, s * 0.204, 0.038, 0.043)
  }
  // The outboard gauge at photograph 9's left edge sits on a separate
  // bracket. Its scale is left generic as the inscription is illegible.
  m.round(c.sage, [3.098, 2.037, -0.374], [0.094, 0.319, 0.162])
  m.axial(c.casing, [3.024, 2.037, -0.422], 0.123, 0.088)
  face(m, [2.982, 2.037, -0.422], Math.PI / 2).dial(0.119, true)
  run(m, c.copper, 0.014, [3.03, 1.938, -0.421], [3.03, 1.706, -0.421], [3.03, 1.706, -0.296])
  for (const y of [1.794, 2.243]) m.rod(c.iron, [3.03, y, -0.416], [3.12, y, -0.288], 0.009)
  run(m, c.insulation, 0.014, [3.03, 2.126, -0.421], [3.03, 2.423, -0.421], [3.167, 2.423, -0.289])
  face(m, [3.082, 2.111, 0], Math.PI / 2).dial(0.069)
  m.axial(c.brass, [3.046, 1.739, 0], 0.028, 0.087)
  m.round(c.iron, [3.001, 1.739, 0], [0.022, 0.026, 0.173])
}

function machinery(m: Compartment) {
  // Starboard hoist casing and overhead motor. ONI, Periscopes.
  m.box(c.sage, [1.42, 2.825, 0.467], [0.52, 0.137, 0.255])
  for (const x of [1.229, 1.591]) m.post(c.casing, x, 2.866, 0.467, roof - 2.866, 0.035)
  m.axial(c.casting, [1.407, 2.651, 0.454], 0.129, 0.408)
  for (const x of [1.229, 1.565]) m.axial(c.iron, [x, 2.651, 0.454], 0.142, 0.031)
  m.rod(c.iron, [1.503, 2.65, 0.429], [1.503, 2.65, 0.185], 0.054)
  m.round(c.sage, [1.28, 1.753, 0.552], [0.477, 0.63, 0.137])
  for (const h of [1.539, 1.964]) m.rod(c.casing, [1.321, h, 0.561], [1.321, h, 0.731], 0.028)
  m.axial(c.iron, [1.272, 1.74, 0.433], 0.135, 0.384)
  for (const x of [1.12, 1.417]) m.axial(c.casting, [x, 1.74, 0.433], 0.165, 0.043)
  for (let i = 0; i < 17; i++) m.rim(c.tin, [1.153 + i * 0.014, 1.74, 0.433], 0.136, 0.006)
  for (const x of [1.171, 1.357]) m.post(c.iron, x, 1.829, 0.512, 0.761, 0.009)
  m.block(1.27, 0.482, 0.536, 0.43, 'tower')
  // Return the hydraulic lines into the motor and the base of the hoist.
  for (const x of [1.141, 1.218]) {
    run(
      m,
      c.copper,
      0.012,
      [x, deck, 0.522],
      [x, 1.339, 0.522],
      [x, 1.339, 0.477],
      [x, 1.499, 0.477],
      [x, 1.499, 0.536],
    )
    m.post(c.iron, x, deck, 0.522, 0.056, 0.021)
    run(
      m,
      c.copper,
      0.012,
      [x, 1.994, 0.538],
      [x, 2.229, 0.538],
      [x + 0.123, 2.353, 0.562],
      [x + 0.123, 2.657, 0.562],
    )
  }
  // Compact static instrument cabinet on the aft return.
  m.round(c.casing, [0.86, 1.913, 0], [0.238, 0.724, 0.552])
  m.round(c.sage, [0.985, 1.913, 0], [0.025, 0.68, 0.519], 0.008)
  for (const s of sides) {
    for (const y of [1.672, 2.102]) m.axial(c.rib, [0.706, y, s * 0.156], 0.012, 0.142)
    for (let i = 0; i < 3; i++) {
      const y = 1.729 + i * 0.198
      face(m, [0.997, y, s * 0.144], -Math.PI / 2).dial(0.076)
      face(m, [0.997, y, s * 0.039], -Math.PI / 2).pin(c.black, 0, 0, 0, 0.045, 0.019)
    }
    for (let i = 0; i < 3; i++) {
      const z = s * (0.078 + i * 0.054)
      run(
        m,
        c.insulation,
        0.014,
        [0.9, 1.58, z],
        [0.9, 1.342, z],
        [0.783, 1.239, z],
        [0.783, deck, z],
      )
    }
  }
  m.block(0.878, 0, 0.332, 0.537, 'tower')
}

export function enclosedTower(m: Compartment) {
  observer(m)
  forwardPanel(m)
  machinery(m)
  // Feed from the guarded lamp follows the crown back to a junction box.
  m.round(c.rib, [1.246, 2.981, -0.387], [0.289, 0.14, 0.202])
  for (const x of [1.163, 1.315]) m.post(c.brass, x, 2.899, -0.396, 0.022, 0.011)
  run(
    m,
    c.insulation,
    0.013,
    [1.326, 2.974, -0.387],
    [1.728, 2.974, -0.387],
    [1.836, 2.974, -0.465],
    [2.061, 2.974, -0.465],
  )
  for (const x of [1.466, 1.684]) m.post(c.iron, x, 2.959, -0.387, 0.092, 0.021)
  // Service runs terminate on both deck plates, close to the shell.
  for (const s of sides) {
    for (const [x, z] of [
      [1.809, 0.793],
      [2.924, 0.571],
    ]) {
      for (let j = -1; j <= 1; j++) {
        const u = x + j * 0.044,
          v = s * (z - (x > 2 ? j * 0.028 : 0))
        m.post(j === 0 ? c.copper : c.sage, u, deck, v, roof - deck, 0.015)
        for (const h of [deck, 1.251, 2.433, roof - 0.049]) m.post(c.iron, u, h, v, 0.049, 0.02)
      }
    }
    for (const y of [1.251, 2.433]) {
      m.rod(c.rib, [1.746, y + 0.024, s * 0.774], [1.868, y + 0.024, s * 0.774], 0.013)
      m.rod(c.rib, [2.855, y + 0.024, s * 0.593], [2.979, y + 0.024, s * 0.515], 0.013)
    }
  }
}
