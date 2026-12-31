import * as T from 'three'
import { c, Compartment } from './Compartment.ts'
import { face, handle, run } from './fittings.ts'

const port = Math.PI
// German arrangement, frame 39 end. The two auxiliary machines have
// different foundations, barrel diameters and motor lengths.
export function pumpFlat(m: Compartment, y: number) {
  for (const [x, z, r, height] of [
    [-0.957, -1.386, 0.263, 1.44],
    [-0.29, -1.493, 0.194, 1.225],
  ]) {
    const d = r + 0.057
    m.block(x, z, d * 2, d * 2)
    m.round(c.iron, [x, y + 0.047, z], [2 * d, 0.094, 2 * d])
    const motor = height - 0.65
    m.post(c.sage, x, y + 0.087, z, 0.323, r, r * 0.94, 36)
    m.post(c.casing, x, y + 0.41, z, 0.235, r * 0.94, r * 0.65, 36)
    m.post(c.casting, x, y + 0.645, z, motor, r * 0.744, r * 0.744, 36)
    for (const h of [0.11, 0.396, 0.629, height - 0.055]) {
      const radius = h < 0.5 ? r + 0.015 : r * 0.856
      m.post(c.rib, x, y + h, z, 0.037, radius, radius, 36)
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5
        m.post(
          c.iron,
          x + (radius - 0.012) * Math.cos(a),
          y + h + 0.036,
          z + (radius - 0.012) * Math.sin(a),
          0.012,
          0.008,
          0.008,
          6,
        )
      }
    }
    for (let i = 0; i < 22; i++) {
      const a = (i * Math.PI) / 11
      m.add(c.sage, new T.BoxGeometry(0.014, motor - 0.168, 0.029).rotateY(a), [
        x + r * 0.77 * Math.sin(a),
        y + 0.656 + motor / 2,
        z + r * 0.77 * Math.cos(a),
      ])
    }
    m.post(c.sage, x, y + height - 0.018, z, 0.063, r * 0.763, r * 0.574, 36)
    m.ring(c.iron, [x, y + height + 0.045, z], r * 0.446, 0.007)
    run(m, c.sage, 0.071, [x, y + 0.247, z], [x, y + 0.247, -1.009], [x, y, -1.009])
    face(m, [x, y + 0.247, -1.128], port).pin(c.casting, 0, 0, 0, 0.042, 0.102, 28)
    m.round(c.iron, [x, y + 0.551, z + r], [0.17, 0.152, 0.109])
    face(m, [x, y + 0.55, z + r + 0.05], port).wheel(0.106, 0.079)
    run(
      m,
      c.copper,
      0.013,
      [x, y + 0.558, z + r],
      [x + 0.138, y + 0.558, z + r],
      [x + 0.138, y + 0.921, z + r],
      [x + 0.138, y + 0.921, z],
    )
    m.block(x, -1.022, 0.21, 0.197)
  }
  // Separate flow indication and valve chest beside the pump motors.
  m.block(0.685, -1.402, 1.367, 0.926)
  for (const h of [0.196, 0.62]) m.axial(c.casing, [0.677, y + h, -1.31], 0.069, 1.306)
  for (const x of [0.168, 0.489, 0.81, 1.131]) {
    m.post(c.sage, x, y, -1.261, 0.877, 0.073)
    for (const h of [0.196, 0.62]) {
      face(m, [x, y + h, -1.29], port).pin(c.casting, 0, 0, 0, 0.154, 0.096, 16)
      face(m, [x, y + h, -1.143], port).wheel(0.128, 0.113)
    }
    run(m, c.casing, 0.046, [x, y + 0.834, -1.261], [x, y + 0.96, -1.261], [x, y + 0.96, -1.594])
  }
  // Port distilling unit and insulated supply against the shell.
  for (const x of [0.294, 0.973]) {
    m.post(c.rib, x, y, -1.643, 1.317, 0.162, 0.162, 28)
    for (const h of [0.138, 0.94, 1.272]) m.post(c.iron, x, y + h, -1.643, 0.044, 0.178)
    m.post(c.sage, x, y + 1.315, -1.643, 0.093, 0.155, 0.073)
    run(
      m,
      c.copper,
      0.028,
      [x, y + 1.391, -1.643],
      [x, y + 1.527, -1.643],
      [x, y + 1.527, -1.32],
      [x, y + 1.302, -1.32],
    )
    face(m, [x, y + 1.277, -1.36], port).pin(c.casting, 0, 0, 0, 0.123, 0.061, 20)
    face(m, [x, y + 1.277, -1.239], port).dial(0.09)
  }
  m.axial(c.rib, [0.629, y + 1.119, -1.366], 0.053, 1.118)
  for (const x of [0.296, 0.971])
    m.rod(c.casing, [x, y + 1.119, -1.55], [x, y + 1.119, -1.361], 0.051)
  face(m, [0.633, y + 1.125, -1.383], port).pin(c.iron, 0, 0, 0, 0.165, 0.114)
  face(m, [0.633, y + 1.125, -1.22], port).dial(0.129, true)
}

export function navigation(m: Compartment, y: number) {
  // Working top below the existing task lamp. Shallow drawers on either
  // side of an open knee recess. Keep paper above the wood and below tools.
  const h = y + 0.942
  m.block(2.711, -1.407, 2.51, 0.751)
  m.round(c.trim, [2.711, h - 0.032, -1.407], [2.51, 0.064, 0.751], 0.011)
  m.box(c.oak, [2.711, h, -1.398], [2.472, 0.01, 0.696])
  for (const x of [1.857, 3.564]) {
    m.round(c.trim, [x, y + 0.447, -1.426], [0.727, 0.892, 0.659])
    for (let i = 0; i < 5; i++) {
      const v = y + 0.143 + i * 0.163
      m.round(c.oak, [x, v, -1.082], [0.689, 0.149, 0.04], 0.006)
      handle(m, x, v, -1.061, 1, 0.153)
      for (const t of [-1, 1])
        m.rod(c.brass, [x + 0.296 * t, v, -1.063], [x + 0.296 * t, v, -1.056], 0.008)
    }
  }
  m.box(c.board, [2.696, y + 0.473, -1.708], [0.996, 0.804, 0.048])
  m.axial(c.nickel, [2.688, y + 0.179, -1.584], 0.019, 0.994)
  m.round(c.trim, [2.692, h + 0.238, -1.735], [2.427, 0.474, 0.058])
  for (const x of [1.689, 1.979, 3.281, 3.576]) {
    m.round(c.oak, [x, h + 0.241, -1.687], [0.277, 0.401, 0.042])
    face(m, [x, h + 0.173, -1.664], port).pin(c.brass, 0, 0, 0, 0.029, 0.021)
  }
  for (let i = 0; i < 9; i++) {
    const x = 2.202 + i * 0.105
    m.round(
      [c.leather, c.wool, c.board][i % 3],
      [x, h + 0.155, -1.624],
      [0.097, 0.284 - 0.023 * (i % 4), 0.154],
      0.006,
    )
    for (const d of [0.071, 0.208]) m.box(c.straw, [x, h + d, -1.545], [0.086, 0.006, 0.004])
  }
  m.axial(c.brass, [2.625, h + 0.111, -1.526], 0.009, 1.023)
  for (const x of [2.114, 3.136]) m.post(c.brass, x, h, -1.526, 0.123, 0.012)
  for (const x of [1.754, 3.598])
    for (let j = 0; j < 3; j++) {
      const u = x + 0.078 * j
      m.rod(c.linen, [u, h + 0.043, -1.612], [u, h + 0.043, -1.113], 0.036, 0.036, 24)
      m.rod(c.trim, [u, h + 0.043, -1.115], [u, h + 0.043, -1.109], 0.021)
      for (const z of [-1.505, -1.223])
        m.rod(c.rope, [u, h + 0.043, z], [u, h + 0.043, z + 0.014], 0.038)
    }
  m.add(c.paper, new T.PlaneGeometry(1.108, 0.445).rotateX(-Math.PI / 2), [
    2.649,
    h + 0.008,
    -1.295,
  ])
  for (let i = 0; i < 2; i++)
    m.box(c.trim, [2.757, h + 0.015, -1.344 + 0.065 * i], [0.489, 0.011, 0.021], -0.118)
  for (const x of [2.584, 2.917])
    m.box(c.brass, [x, h + 0.024, -1.31 + (x - 2.75) * 0.118], [0.012, 0.007, 0.096], 0.124)
  for (const x of [2.23, 2.36])
    m.rod(c.bronze, [2.296, h + 0.013, -1.444], [x, h + 0.013, -1.208], 0.007, 0.002)
  m.post(c.iron, 2.296, h + 0.01, -1.444, 0.011, 0.015)
  // Arm from the chart light back to the top of the rear board.
  m.post(c.iron, 2.52, h + 0.451, -1.718, 0.174, 0.018)
  m.round(c.brass, [2.52, h + 0.47, -1.718], [0.078, 0.036, 0.052], 0.006)
  // Manual A.VIII. Repeater near the navigation station. Plain compass
  // card with subdivision ticks, no invented calibration or maker mark.
  const compass = face(m, [4.019, y + 1.327, -1.301], port)
  m.post(c.casing, 4.019, y, -1.4, 1.33, 0.038)
  compass.pin(c.casing, 0, 0, -0.12, 0.058, 0.133, 40)
  compass.pin(c.black, 0, 0, 0.058, 0.066, 0.112, 48)
  compass.rim(c.brass, 0.063, 0.122, 0.009)
  for (let i = 0; i < 64; i++) {
    const a = (i * Math.PI) / 32
    const radius = i % 8 === 0 ? 0.068 : i % 2 === 0 ? 0.086 : 0.096
    m.rod(
      c.linen,
      compass.pos(0.105 * Math.sin(a), 0.105 * Math.cos(a), 0.067),
      compass.pos(radius * Math.sin(a), radius * Math.cos(a), 0.067),
      i % 8 === 0 ? 0.003 : 0.0015,
    )
  }
  compass.pin(c.brass, 0, 0, 0.066, 0.075, 0.016)
  m.rod(c.red, compass.pos(0, 0, 0.072), compass.pos(0, 0.091, 0.072), 0.003)
  // Forward valve box and return legs, clear of the search sight.
  m.block(4.56, -1.378, 0.925, 0.733)
  m.round(c.casting, [4.56, y + 0.793, -1.49], [0.898, 1.576, 0.358])
  for (const x of [4.268, 4.56, 4.852]) {
    m.post(c.sage, x, y, -1.248, 1.353, 0.05)
    for (const v of [0.303, 0.751, 1.152]) {
      face(m, [x, y + v, -1.32], port).pin(c.rib, 0, 0, 0, 0.151, 0.078)
      face(m, [x, y + v, -1.172], port).wheel(0.109, 0.115)
    }
    face(m, [x, y + 1.454, -1.315], port).dial(0.094)
  }
}
