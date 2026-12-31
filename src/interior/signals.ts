import * as T from 'three'
import { accommodation as a } from '../config/dimensions.ts'
import { c, Compartment } from './Compartment.ts'
import { face, run } from './fittings.ts'
import { ledger, signs, sole, stool } from './joinery.ts'

const top = -1.158
// Shallow black fluted grips with an index and a metal skirt.
function knob(m: Compartment, x: number, y: number, z: number, r: number) {
  const f = face(m, [x, y, z])
  f.pin(c.tin, 0, 0, -0.002, 0.007, r * 1.18, 24)
  f.pin(c.rubber, 0, 0, 0.007, 0.029, r, 16)
  f.pin(c.black, 0, 0, 0.029, 0.035, r * 0.78, 16)
  if (r > 0.022) {
    f.rim(c.iron, 0.004, r * 1.12, 0.0018)
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.53
      m.rod(
        c.linen,
        [x + Math.sin(a) * r * 1.15, y + Math.cos(a) * r * 1.15, z - 0.005],
        [x + Math.sin(a) * r * 1.33, y + Math.cos(a) * r * 1.33, z - 0.005],
        0.001,
      )
    }
  }
  m.box(c.linen, [x, y + r * 0.41, z - 0.036], [0.003, r * 0.61, 0.002])
}

function caseFront(
  m: Compartment,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  col: number,
) {
  const depth = y < -0.945 ? 0.256 : 0.101
  m.round(c.iron, [x, y, z + depth / 2], [w - 0.013, h - 0.009, depth], 0.012)
  m.round(col, [x, y, z], [w, h, 0.022], 0.008)
  for (const t of signs) {
    const u = x + t * (w / 2 - 0.023)
    for (const i of signs)
      face(m, [u, y + i * (h / 2 - 0.021), z]).pin(c.tin, 0, 0, 0.011, 0.016, 0.006, 6)
    run(
      m,
      c.nickel,
      0.007,
      [u, y - 0.053, z],
      [u, y - 0.053, z - 0.047],
      [u, y + 0.053, z - 0.047],
      [u, y + 0.053, z],
    )
  }
}

// Graduated half-disc behind a stepped bezel. Uncalibrated display artwork.
function arc(m: Compartment, x: number, y: number, z: number, r: number) {
  for (const [i, col] of [c.black, c.straw, c.red, c.linen].entries()) {
    m.add(col, new T.CircleGeometry(r * (1 - i * 0.061), 48, 0, Math.PI), [x, y, z - 0.001 * i])
  }
  for (let i = 0; i <= 48; i++) {
    const t = (i * Math.PI) / 48
    m.rod(
      c.iron,
      [x + 0.922 * r * Math.cos(t), y + 0.922 * r * Math.sin(t), z - 0.005],
      [
        x + (i % 4 ? 0.855 : 0.766) * r * Math.cos(t),
        y + (i % 4 ? 0.855 : 0.766) * r * Math.sin(t),
        z - 0.005,
      ],
      0.0012,
    )
  }
  m.rod(c.black, [x, y, z - 0.007], [x - r * 0.24, y + r * 0.89, z - 0.007], 0.002)
  knob(m, x, y, z - 0.009, 0.032)
}

// Band seated on the hook, ear cushions on opposite ends of the spring.
function headset(m: Compartment, x: number, y: number, z: number) {
  m.rod(c.iron, [x, y, z], [x, y, z - 0.108], 0.009)
  m.post(c.tin, x, y, z - 0.104, 0.024, 0.009)
  face(m, [x, y, z]).pin(c.bronze, 0, 0, -0.004, 0.009, 0.021, 16)
  m.add(
    c.leather,
    new T.CylinderGeometry(0.099, 0.099, 0.034, 28, 1, true, -0.92, 1.84).rotateX(-Math.PI / 2),
    [x, y - 0.082, z - 0.07],
  )
  for (const offset of [-0.012, 0.012]) {
    m.add(c.black, new T.TorusGeometry(0.094, 0.004, 6, 32, Math.PI), [
      x,
      y - 0.082,
      z - 0.07 + offset,
    ])
  }
  for (const s of signs) {
    m.round(c.leather, [x + s * 0.094, y - 0.085, z - 0.07], [0.019, 0.033, 0.039], 0.005)
    m.axial(c.nickel, [x + s * 0.094, y - 0.084, z - 0.07], 0.006, 0.023)
    m.post(c.tin, x + s * 0.094, y - 0.158, z - 0.07, 0.078, 0.007)
    m.axial(c.black, [x + s * 0.092, y - 0.158, z - 0.07], 0.045, 0.036)
    m.rim(c.rubber, [x + s * 0.073, y - 0.158, z - 0.07], 0.037, 0.011)
    m.axial(c.bronze, [x + s * 0.111, y - 0.158, z - 0.07], 0.019, 0.006)
  }
  const cable = new T.CatmullRomCurve3([
    new T.Vector3(x + 0.09, y - 0.19, z - 0.07),
    new T.Vector3(x + 0.094, y - 0.294, z - 0.07),
    new T.Vector3(x + 0.025, y - 0.351, z - 0.048),
    new T.Vector3(x - 0.117, y - 0.296, z - 0.033),
    new T.Vector3(x - 0.117, y - 0.241, z - 0.008),
  ])
  m.add(c.insulation, new T.TubeGeometry(cable, 36, 0.004, 7, false))
}

// Pairs of light transmitter drawers, inset meter windows and the broad
// receiver fascia with a right-hand scale seen in the period W/T views.
function wireless(m: Compartment, x: number) {
  for (let j = 0; j < 2; j++) {
    const y = top + 0.153 + 0.266 * j,
      u = x - 0.344,
      z = 1.115
    caseFront(m, u, y, z, 0.423, 0.258, c.sage)
    for (const s of signs) {
      face(m, [u + s * 0.101, y + 0.054, z - 0.011]).dial(0.043)
      knob(m, u + s * 0.114, y - 0.059, z - 0.011, 0.025)
    }
    knob(m, u, y - 0.031, z - 0.011, 0.048)
    m.box(c.black, [u, y + 0.088, z - 0.012], [0.078, 0.019, 0.005])
    m.box(c.tin, [u, y + 0.088, z - 0.015], [0.06, 0.004, 0.002])
  }
  const u = x + 0.195,
    z = 1.114
  caseFront(m, u, top + 0.153, z, 0.615, 0.258, c.casing)
  m.round(c.iron, [u + 0.124, top + 0.166, z - 0.014], [0.203, 0.116, 0.011])
  m.box(c.linen, [u + 0.124, top + 0.166, z - 0.021], [0.185, 0.095, 0.006])
  for (let i = 0; i < 18; i++)
    m.box(
      c.black,
      [u + 0.043 + 0.0096 * i, top + 0.165, z - 0.025],
      [0.002, i % 3 ? 0.049 : 0.081, 0.002],
    )
  m.box(c.red, [u + 0.105, top + 0.166, z - 0.027], [0.003, 0.091, 0.002])
  for (const d of [-0.2, -0.119, -0.038, 0.043, 0.124, 0.205])
    knob(m, u + d, top + 0.066, z - 0.012, d === 0.124 ? 0.029 : 0.017)
  m.box(c.rib, [u - 0.109, top + 0.169, z - 0.015], [0.221, 0.128, 0.009])
  for (let i = 0; i < 6; i++)
    m.box(c.iron, [u - 0.11, top + 0.129 + i * 0.014, z - 0.021], [0.16, 0.004, 0.002])
  caseFront(m, u, top + 0.419, z, 0.615, 0.258, c.rib)
  arc(m, u + 0.094, top + 0.368, z - 0.012, 0.161)
  face(m, [u - 0.151, top + 0.454, z - 0.011]).dial(0.059, true)
  knob(m, u - 0.155, top + 0.349, z - 0.011, 0.026)
}

// M A.V and British inventory. A separate bearing unit beside the
// backup all-wave receiver. Rounded hood, central meter and toggles
// after E 381 S installation views and an E 381 H close-up. See the audit.
function listening(m: Compartment, x: number) {
  const u = x - 0.285,
    z = 1.11,
    y = top + 0.288
  caseFront(m, u, y, z, 0.474, 0.526, c.casing)
  const unit = face(m, [u, y + 0.033, z - 0.011])
  unit.pin(c.iron, 0, 0, 0, 0.048, 0.192, 56)
  unit.rim(c.brass, 0.043, 0.183, 0.009)
  unit.dial(0.172)
  unit.pin(c.rubber, 0, 0, 0.071, 0.101, 0.067, 32)
  unit.rim(c.nickel, 0.099, 0.056, 0.005)
  unit.pin(c.iron, 0, 0, 0.102, 0.115, 0.035, 16)
  for (let j = 0; j < 5; j++) knob(m, u - 0.142 + j * 0.071, y - 0.195, z - 0.012, 0.019)
  const v = x + 0.25
  caseFront(m, v, top + 0.151, z, 0.545, 0.25, c.sage)
  face(m, [v, top + 0.167, z - 0.011]).dial(0.044)
  for (const s of signs) {
    knob(m, v + 0.162 * s, top + 0.097, z - 0.011, 0.028)
    run(
      m,
      c.nickel,
      0.005,
      [v + 0.089 * s, top + 0.155, z - 0.011],
      [v + 0.089 * s, top + 0.155, z - 0.032],
      [v + 0.097 * s, top + 0.188, z - 0.051],
    )
    m.box(c.brass, [v + s * 0.176, top + 0.247, z - 0.016], [0.031, 0.052, 0.016])
  }
  m.add(
    c.rib,
    new T.CylinderGeometry(0.114, 0.114, 0.515, 32, 1, false, 0, Math.PI).rotateZ(Math.PI / 2),
    [v, top + 0.274, 1.228],
  )
  m.round(c.glass, [v, top + 0.352, 1.159], [0.313, 0.039, 0.044], 0.005)
  m.box(c.straw, [v, top + 0.352, 1.135], [0.293, 0.022, 0.005])
  for (let k = 0; k < 20; k++)
    m.box(
      c.iron,
      [v - 0.133 + 0.014 * k, top + 0.352, 1.131],
      [0.002, k % 4 ? 0.011 : 0.019, 0.002],
    )
}

export function signals(m: Compartment) {
  // Keep the dished return clear behind the first cabin.
  m.box(c.oak, [5.816, -1.056, 0.908], [0.048, 1.664, 1.127])
  m.box(c.trim, [5.768, -1.575, 1.047], [0.048, 0.517, 0.736])
  m.block(5.82, 0.936, 0.082, 1.127)
  for (const [lo, hi] of [
    [5.84, a.listening],
    [a.listening, a.opposite],
  ]) {
    const x = (lo + hi) / 2,
      w = hi - lo - 0.06
    m.round(c.trim, [x, top - 0.034, 1.091], [w, 0.068, 0.799], 0.014)
    m.box(c.board, [x, top - 0.014, 1.094], [w - 0.032, 0.031, 0.76])
    m.block(x, 1.092, w, 0.805)
    for (const s of signs) {
      const u = x + s * (w / 2 - 0.045)
      m.post(c.casing, u, sole, 1.07, top - sole - 0.044, 0.027)
      m.rod(c.iron, [u, top - 0.35, 1.07], [u, top - 0.065, 0.757], 0.019)
      m.post(c.iron, u, top, 1.089, 0.75, 0.017)
      run(
        m,
        c.insulation,
        0.012,
        [u, top + 0.032, 1.25],
        [u, top + 0.032, 1.045],
        [u, top + 0.66, 1.045],
        [u, top + 0.66, 1.15],
      )
      for (const h of [0.119, 0.493]) m.box(c.tin, [u, top + h, 1.069], [0.047, 0.013, 0.075])
    }
    m.box(c.casting, [x, top + 0.013, 1.251], [w - 0.15, 0.026, 0.286])
    // Receiver feet sit on a shared tray. Keep the side cable clamps
    // clear of the fascia and support the upper wireless cases.
    if (lo < a.listening) {
      m.box(c.iron, [x - 0.025, top + 0.286, 1.173], [1.11, 0.007, 0.134])
      for (const t of signs) m.post(c.casting, x - 0.026 + t * 0.552, top, 1.174, 0.289, 0.011)
    }
    for (const t of signs) {
      m.box(c.casting, [x + t * 0.356, top - 0.152, 0.786], [0.453, 0.176, 0.18])
      m.round(c.oak, [x + t * 0.356, top - 0.151, 0.69], [0.437, 0.157, 0.017], 0.004)
      face(m, [x + t * 0.356, top - 0.147, 0.681]).pin(c.brass, 0, 0, 0, 0.024, 0.018)
    }
    if (lo < a.listening) wireless(m, x)
    else listening(m, x)
    // Open timber door with a fixed return, hooks and paperwork.
    const jamb = hi - 0.212
    m.box(c.trim, [jamb, -1.027, 0.358], [0.385, 1.72, 0.047])
    for (const y of [-0.598, -1.419]) m.round(c.oak, [jamb, y, 0.33], [0.335, 0.742, 0.018])
    m.block(jamb, 0.355, 0.393, 0.079)
    m.box(c.rib, [jamb, -0.949, 0.314], [0.301, 0.117, 0.02])
    for (let i = 0; i < 4; i++)
      m.box(c.black, [jamb, -0.912 - 0.023 * i, 0.302], [0.271, 0.009, 0.009])
    headset(m, jamb, -0.437, 0.321)
    m.block(jamb, 0.273, 0.255, 0.167)
    face(m, [jamb - 0.117, -0.678, 0.321]).pin(c.iron, 0, 0, 0, 0.014, 0.016)
    // An unlettered watch sheet pinned below the headset.
    m.box(c.linen, [jamb, -1.24, 0.317], [0.194, 0.268, 0.006])
    for (let i = 0; i < 15; i++)
      m.box(c.iron, [jamb, -1.14 - i * 0.014, 0.313], [i === 0 ? 0.068 : 0.145, 0.0015, 0.002])
    for (const t of signs)
      face(m, [jamb + t * 0.081, -1.118, 0.31]).pin(c.brass, 0, 0, 0, 0.007, 0.005)
    // Side-mounted terminal strip. Leads return to the bench side.
    const wall = lo + 0.042
    m.round(c.casting, [wall, -0.763, 0.769], [0.064, 0.415, 0.321], 0.008)
    for (let i = 0; i < 3; i++) {
      const u = -0.61 - i * 0.11
      m.axial(c.iron, [wall + 0.035, u, 0.769], 0.042, 0.027)
      m.axial(c.brass, [wall + 0.054, u, 0.769], 0.019, 0.021)
      for (const t of signs) m.axial(c.black, [wall + 0.034, u, 0.769 + t * 0.096], 0.018, 0.022)
    }
    for (let i = 0; i < 2; i++) {
      const v = 0.718 + i * 0.104,
        h = -1.016 - i * 0.037
      m.axial(c.iron, [wall + 0.019, h, 1.067], 0.016, 0.079)
      run(
        m,
        c.rubber,
        0.008,
        [wall + 0.014, -0.947, v],
        [wall + 0.014, h, v],
        [wall + 0.014, h, 1.067],
        [wall + 0.04, h, 1.067],
      )
    }
    m.round(c.trim, [lo + 0.061, -1.037, 0.36], [0.082, 1.706, 0.062])
    m.block(lo + 0.061, 0.36, 0.083, 0.067)
    m.box(c.oak, [x, -0.228, 0.358], [w + 0.038, 0.113, 0.054])
    stool(m, x + 0.064, 0.69)
    ledger(m, x - 0.046, top + 0.002, 0.84)
    m.round(c.leather, [x - 0.372, top + 0.015, 0.85], [0.222, 0.028, 0.137])
    m.box(c.linen, [x - 0.372, top + 0.03, 0.85], [0.204, 0.007, 0.116])
    m.axial(c.iron, [x - 0.372, top + 0.043, 0.838], 0.009, 0.132)
    m.post(c.iron, x + 0.288, top, 0.862, 0.118, 0.046)
    m.post(c.black, x + 0.288, top + 0.118, 0.862, 0.002, 0.043)
    m.add(c.tin, new T.TorusGeometry(0.03, 0.004, 6, 24), [x + 0.344, top + 0.066, 0.862])
    m.ring(c.tin, [x + 0.288, top + 0.119, 0.862], 0.046, 0.003)
  }
}
