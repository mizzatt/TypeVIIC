import * as T from 'three'
import { Compartment, c } from './Compartment.ts'
import { face, run } from './fittings.ts'

const sides = [-1, 1]
export function tin(m: Compartment, x: number, y: number, z: number, i: number) {
  const r = 0.052,
    h = i % 3 === 1 ? 0.124 : 0.144
  m.post(c.tin, x, y, z, h, r, r, 24)
  m.post(
    [c.straw, c.sage, c.tin, c.linen][i % 4],
    x,
    y + 0.017,
    z,
    h - 0.034,
    r + 0.001,
    r + 0.001,
    24,
  )
  for (const a of [0.006, h - 0.005]) m.ring(c.iron, [x, y + a, z], r, 0.003)
  m.ring(c.zinc, [x, y + h, z], 0.037, 0.002)
}

// US inspection, British salvage narrative and contemporary U 93 food
// account establish the cargo classes. Packaging and lashings are inferred.
export function crate(m: Compartment, x: number, y: number, z: number, contents: number) {
  const s = Math.sign(z)
  m.round(c.trim, [x, y + 0.012, z], [0.513, 0.024, 0.432], 0.004)
  for (const a of sides) {
    m.box(c.board, [x + a * 0.241, y + 0.135, z], [0.027, 0.223, 0.428])
    for (const b of sides) {
      m.box(c.oak, [x + a * 0.21, y + 0.128, z + b * 0.184], [0.033, 0.22, 0.035])
      for (let i = 0; i < 3; i++)
        m.rod(
          c.iron,
          [x + a * 0.21, y + 0.063 + i * 0.071, z + b * 0.201],
          [x + a * 0.21, y + 0.063 + i * 0.071, z + b * 0.225],
          0.005,
        )
    }
    for (let i = 0; i < 3; i++)
      m.box(
        i === 1 ? c.board : c.planks,
        [x, y + 0.063 + i * 0.071, z + a * 0.21],
        [0.474, 0.058, 0.019],
      )
  }
  if (contents === 0) {
    m.round(c.board, [x, y + 0.255, z], [0.518, 0.023, 0.444], 0.004)
    for (const a of sides) {
      m.box(c.zinc, [x + a * 0.166, y + 0.138, z - s * 0.224], [0.018, 0.266, 0.006])
      m.box(c.zinc, [x + a * 0.166, y + 0.269, z], [0.018, 0.006, 0.448])
    }
  } else if (contents === 1) {
    m.box(c.trim, [x, y + 0.076, z], [0.38, 0.107, 0.322])
    for (let j = -1; j <= 1; j++)
      for (let k = -1; k <= 1; k++) tin(m, x + 0.116 * j, y + 0.129, z + 0.108 * k, j + 4 + k)
  } else {
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 3; k++)
        for (let a = 0; a < 3; a++) {
          const n = 3 * j + k + 11 * a
          m.add(
            n % 3 ? c.skin : c.straw,
            new T.IcosahedronGeometry(0.052, 1)
              .scale(1.096, 1, 1.01)
              .rotateY(n)
              .rotateX(0.37 * n),
            [
              x + (j - 1) * 0.128 + 0.003 * Math.sin(n),
              y + 0.076 + a * 0.101 + 0.002 * Math.cos(n * 1.5),
              z + (k - 1) * 0.109,
            ],
          )
        }
  }
}

function cured(m: Compartment, x: number, z: number, length: number, k: number) {
  const top = -0.648
  m.rim(c.rope, [x, top, z], 0.089, 0.006)
  const profile = [
    [0, 0],
    [0.02, -0.016],
    [0.036, -0.056],
    [0.037, -length + 0.061],
    [0.031, -length + 0.022],
    [0.015, -length + 0.003],
    [0, -length],
  ]
  const g = new T.LatheGeometry(
    profile.map(([r, h]) => new T.Vector2(r, h)),
    16,
  )
  const p = g.attributes.position
  for (let j = 0; j < p.count; j++) p.setX(j, p.getX(j) + 0.024 * Math.sin(p.getY(j) * 9 + k))
  g.computeVertexNormals()
  m.add(k % 2 ? c.cured : c.leather, g, [x, -0.826, z])
  m.rod(c.rope, [x, -0.734, z], [x + 0.024 * Math.sin(k), -0.857, z], 0.004)
  for (const t of [0.082, 0.182, length - 0.078])
    m.ring(c.rope, [x + 0.024 * Math.sin(k - t * 9), -0.826 - t, z], 0.038, 0.003)
}

function coat(m: Compartment, x: number, s: number, col: number) {
  const z = 0.511 * s
  // A jacket folded over a suspension member. The arms and bound cuffs
  // curl inwards along the front of the berth.
  const g = new T.PlaneGeometry(1, 1, 34, 22)
  const p = g.attributes.position
  for (let j = 0; j < p.count; j++) {
    const u = p.getX(j),
      t = 0.5 - p.getY(j)
    const a = Math.min(t * 7, Math.PI)
    const b = Math.max(0, t - Math.PI / 7)
    p.setXYZ(
      j,
      0.28 * u + 0.018 * Math.sin(6 * t + u),
      -0.444 - 0.107 * (1 - Math.sin(a)) - 1.17 * b + 0.031 * b * Math.cos(24 * u),
      z + s * (0.115 * Math.cos(a) + 0.016 * Math.sin(16 * u + 7 * t)),
    )
  }
  g.computeVertexNormals()
  m.add(col, g, [x, 0, 0])
  for (const a of sides) {
    run(
      m,
      col,
      0.048,
      [x + a * 0.086, -0.599, z - s * 0.108],
      [x + a * 0.137, -0.745, z - s * 0.155],
      [x + a * 0.082, -1.007, z - s * 0.162],
      [x + a * 0.113, -1.118, z - s * 0.133],
    )
    m.post(c.iron, x + a * 0.113, -1.139, z - s * 0.133, 0.04, 0.05)
  }
}

export function provisions(m: Compartment) {
  for (const s of sides) {
    const z = s * 0.932
    // Load the end bays separately. Leave the doorway and centre path clear.
    for (const x of [13.785, 20.279]) {
      m.block(x, z, 0.623, 0.65)
      m.box(c.casting, [x, -2.197, z], [0.585, 0.046, 0.504])
      for (const a of sides) {
        m.post(c.iron, x + a * 0.221, -2.395, z - s * 0.196, 0.202, 0.023)
        m.post(c.iron, x + a * 0.221, -2.236, z + s * 0.194, 0.044, 0.023)
      }
      const pitch = 0.272 // top of binding on closed crate
      const top = -2.174 + (x < 14 ? 2 : 1) * pitch
      crate(m, x, -2.174, z, 0)
      if (x < 14) crate(m, x, -2.174 + pitch, z, 0)
      crate(m, x, top, z, s > 0 ? 2 : 1)
      for (const a of sides) {
        m.post(c.casing, x + a * 0.263, -2.195, z - s * 0.232, top + 2.542, 0.016)
        m.axial(c.rope, [x, top + 0.123 + a * 0.065, z - s * 0.236], 0.009, 0.558)
      }
    }
    if (s < 0)
      for (let k = 0; k < 4; k++)
        cured(m, 13.572 + k * 0.119, s * 0.898, 0.364 + 0.067 * Math.cos(2 * k), k)
    // Stowed tins on a tray behind the inboard edge of the lower tier.
    for (const x of s < 0 ? [14.717, 18.557] : [16.671, 19.28]) {
      m.box(c.oak, [x, -2.217, s * 0.865], [0.722, 0.035, 0.394])
      for (const a of sides) m.post(c.casing, x + a * 0.299, -2.336, s * 0.88, 0.128, 0.021)
      for (let i = 0; i < 5; i++) tin(m, x + (i - 2) * 0.13, -2.199, s * 0.769, i)
      m.axial(c.brass, [x, -2.124, s * 0.676], 0.009, 0.703)
      for (const a of sides) m.post(c.brass, x + a * 0.348, -2.214, s * 0.676, 0.095, 0.012)
    }
  }
  coat(m, 15.876, -1, c.navy)
  coat(m, 17.23, 1, c.canvas)
  // Isolated gauge as attested in the forward room. Mount location estimated.
  m.round(c.casing, [13.363, -0.964, -0.619], [0.211, 0.367, 0.338])
  m.box(c.iron, [13.229, -0.964, -0.619], [0.061, 0.207, 0.142])
  face(m, [13.47, -0.963, -0.619], -Math.PI / 2).dial(0.141, true)
  run(
    m,
    c.copper,
    0.014,
    [13.377, -1.124, -0.626],
    [13.377, -1.41, -0.626],
    [13.221, -1.41, -0.626],
  )
}
