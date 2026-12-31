import * as T from 'three'
import { foreRoom as f } from '../config/dimensions.ts'
import type { Point } from '../submarine/parts.ts'
import { Compartment, c } from './Compartment.ts'
import { face, run } from './fittings.ts'
import { pressureSection } from './layout.ts'
import { provisions } from './stores.ts'
const sides = [-1, 1]

// Rolled-edge cloth and compressed mattresses. Vary the gathered end and
// seam direction deterministically so that returning to a berth is stable.
export function pad(m: Compartment, color: number, at: Point, size: Point, seed: number) {
  const [l, h, w] = size
  const pillow = l < 0.41 && h > 0.11
  // Even sampling across the face as well as the turn at the sewn edge.
  const n = Math.ceil(14 * l) + 8
  const g = new T.BoxGeometry(l, h, w, n, 4, 12)
  const p = g.attributes.position,
    r = Math.min(0.045, h * 0.45)
  const point = new T.Vector3(),
    inside = new T.Vector3()
  const limit = new T.Vector3(l / 2 - r, h / 2 - r, w / 2 - r)
  const low = limit.clone().negate()
  for (let i = 0; i < p.count; i++) {
    point.fromBufferAttribute(p, i)
    inside.copy(point).clamp(low, limit)
    point.sub(inside).setLength(r).add(inside)
    const { x, y, z } = point,
      u = (2 * x) / l,
      v = (2 * z) / w,
      t = 0.5 + y / h
    const crown = (1 - u ** 4) * (1 - v ** 4)
    const crease = Math.sin(24 * x + seed + 6 * z) + 0.51 * Math.sin(44 * z + 11 * x - seed)
    p.setXYZ(
      i,
      x + 0.004 * Math.cos(18 * z + seed),
      y +
        t *
          ((pillow ? 0.028 : 0.004) * crown +
            (pillow ? 0.009 : 0.004) * crease -
            (pillow ? 0.039 : 0.005) * (1 - crown)),
      z + 0.005 * Math.sin(x * 24 + seed),
    )
  }
  g.computeVertexNormals()
  m.add(color, g, at)
  const edge = Array.from({ length: n + 1 }, (_, i) => {
    const x = (i / n - 0.5) * (l - 2 * r)
    return new T.Vector3(
      x,
      pillow ? -0.018 : 0,
      Math.sign(at[2]) * (-w / 2) + 0.005 * Math.sin(x * 24 + seed),
    )
  })
  m.add(color, new T.TubeGeometry(new T.CatmullRomCurve3(edge), n, 0.0027, 5, false), at)
}

// Quilt spilling over the inner rail. Follow a rounded cloth section
// around the mattress, then gather the hanging edge into vertical folds.
function cover(m: Compartment, x: number, y: number, s: number, k: number) {
  // Lay flat, turn outside the rail, then hang vertically. Fade out the
  // creases under the kit and allow more slack along the free hem.
  const cloth = new T.PlaneGeometry(1, 1, 48, 30)
  const p = cloth.attributes.position
  const hem: T.Vector3[] = []
  const color = [c.wool, c.blanket, c.canvas, c.navy][k % 4]
  for (let j = 0; j < p.count; j++) {
    const u = p.getX(j),
      row = Math.floor(j / 49)
    const turn = (Math.PI / 2) * T.MathUtils.clamp((row - 18) / 6, 0, 1)
    const fall = Math.max(0, (row - 24) / 6)
    const fold =
      Math.sin(23 * u + k + 0.7 * Math.cos(row / 5)) + 0.48 * Math.sin(48 * u + 0.16 * row - k)
    const depth = 0.68 + 0.54 * Math.max(0, 1 - row / 18) - 0.098 * Math.sin(turn)
    const height = 0.04 + 0.098 * Math.cos(turn)
    const slack = 0.128 + 0.022 * (k % 3) + 0.014 * Math.cos(12 * u + k)
    p.setXYZ(
      j,
      u * (0.946 + 0.043 * (k % 4)) + 0.016 * Math.sin(row / 7 + k),
      height + fold * 0.0045 * Math.cos(turn) - slack * fall,
      s * (depth - fold * (0.004 + 0.006 * fall) * Math.sin(turn)),
    )
    if (row === 30) hem.push(new T.Vector3().fromBufferAttribute(p, j))
  }
  cloth.computeVertexNormals()
  m.add(color, cloth, [x, y, 0])
  m.add(color, new T.TubeGeometry(new T.CatmullRomCurve3(hem), 48, 0.003, 5, false), [x, y, 0])
}

export function bag(m: Compartment, x: number, y: number, z: number, k: number) {
  const col = [c.navy, c.sack, c.canvas][k % 3]
  const length = 0.52 + 0.03 * (k % 3)
  const g = new T.LatheGeometry(
    [
      [0, 0],
      [0.108, 0.012],
      [0.142, 0.052],
      [0.138, 0.19],
      [0.143, 0.32],
      [0.12, length - 0.132],
      [0.05, length - 0.064],
      [0.045, length - 0.041],
      [0.077, length],
      [0, length - 0.023],
    ].map(([r, h]) => new T.Vector2(r, h)),
    28,
  )
  const p = g.attributes.position
  for (let j = 0; j < p.count; j++) {
    const a = Math.atan2(p.getX(j), p.getZ(j)),
      d = p.getY(j)
    const r = 1 + (d > length - 0.13 ? 0.085 : 0.021) * Math.sin(11 * a + 7 * d + k)
    p.setXYZ(j, p.getX(j) * r, d, p.getZ(j) * r * 0.87)
  }
  g.computeVertexNormals()
  m.add(col, g.rotateZ(-Math.PI / 2), [x - length / 2, y + 0.139, z])
  for (const dx of [-0.131, 0.088]) {
    m.add(
      c.leather,
      new T.TorusGeometry(dx < 0 ? 0.141 : 0.138, 0.012, 8, 36)
        .scale(0.87, 1, 1)
        .rotateY(Math.PI / 2),
      [x + dx, y + 0.139, z],
    )
    m.round(c.bronze, [x + dx, y + 0.21, z - Math.sign(z) * 0.107], [0.041, 0.032, 0.016], 0.005)
  }
  m.rim(c.rope, [x + length / 2 - 0.057, y + 0.139, z], 0.049, 0.008)
  run(
    m,
    c.leather,
    0.013,
    [x - 0.133, y + 0.269, z],
    [x - 0.095, y + 0.316, z],
    [x + 0.061, y + 0.316, z],
    [x + 0.091, y + 0.277, z],
  )
}

function berth(m: Compartment, x: number, s: number, tier: number, k: number) {
  const y = f.tiers[tier],
    z = s * (f.front + f.back) * 0.5
  const edge = s * f.front
  m.round(c.casting, [x, y - 0.036, z], [1.845, 0.057, 0.631], 0.014)
  m.axial(c.chalk, [x, y - 0.012, edge], 0.025, 1.858)
  for (const a of sides) {
    const u = x + a * 0.878
    m.rod(c.iron, [u, y - 0.053, edge], [u, y - 0.053, s * 1.353], 0.019)
    m.post(c.chalk, u, y - 0.039, edge, 0.221, 0.016)
    m.post(c.bronze, u, y + 0.162, edge, 0.024, 0.023)
    m.axial(c.casing, [u, y - 0.014, edge], 0.037, 0.058)
    m.rod(c.casting, [u, y - 0.066, edge], [u, y - 0.272, s * 1.35], 0.019)
  }
  pad(m, k % 3 ? c.ticking : c.canvas, [x, y + 0.052, z], [1.779, 0.12, 0.565], k)
  const head = [1, 6, 8, 10].includes(k) ? -1 : 1
  pad(m, k % 4 ? c.linen : c.sack, [x + 0.64 * head, y + 0.184, z], [0.39, 0.132, 0.47], k + 3)
  if (k % 3 !== 0) cover(m, x - 0.18 * head, y, s, k)
  else {
    pad(m, c.blanket, [x - 0.55 * head, y + 0.162, z], [0.46, 0.09, 0.536], k)
    pad(m, c.wool, [x - 0.518 * head, y + 0.251, z], [0.426, 0.081, 0.5], k)
  }
  if (k % 3 === 0 || tier === 1)
    bag(
      m,
      x + (k % 3 === 0 ? 0.045 * head : -0.315 * head),
      y + (k % 3 === 0 ? 0.131 : 0.152),
      z + s * 0.029,
      k,
    )
  // Canvas end restraints and short retaining bars, leaving access amidships.
  for (const a of sides) {
    const u = x + a * 0.878
    m.rod(c.chalk, [u, y + 0.157, edge], [u, y + 0.157, s * 1.346], 0.012)
    m.axial(c.iron, [u, y + 0.145, edge], 0.014, 0.087)
  }
}

function lining(m: Compartment, s: number) {
  // Partial sheathing and narrow locker faces in the outboard space
  // between the bunks (US II.B.14 and frames 70 and 54).
  for (let i = 0; i < 9; i++) {
    const x = 14.485 + i * 0.636
    m.box(i % 2 ? c.rib : c.sage, [x, -1.608, s * 1.378], [0.633, 1.208, 0.044])
    for (const y of [-1.61, -0.997]) {
      m.round(c.trim, [x, y, s * 1.339], [0.606, 0.311, 0.046])
      m.round(c.board, [x, y, s * 1.314], [0.566, 0.268, 0.023])
      face(m, [x, y - 0.045, s * 1.301], s < 0 ? Math.PI : 0).pin(c.bronze, 0, 0, 0, 0.023, 0.016)
      for (const a of sides)
        m.box(c.zinc, [x + a * 0.199, y + 0.121, s * 1.292], [0.045, 0.024, 0.013])
    }
  }
  for (const x of [14.19, 16.085, 17.995, 19.887]) {
    m.post(c.casing, x, -2.22, s * 1.332, 1.317, 0.031)
    m.round(c.iron, [x, -2.203, s * 1.332], [0.152, 0.034, 0.148])
    const sec = pressureSection(x)!
    m.rod(
      c.casting,
      [x, -1.467, s * 1.332],
      [x, -1.467, s * Math.sqrt((sec.radius - 0.022) ** 2 - (sec.centerY + 1.467) ** 2)],
      0.042,
    )
    for (const y of f.tiers)
      m.rod(c.rib, [x, y - 0.034, s * 0.646], [x, y - 0.034, s * 1.332], 0.024)
  }
  m.block(17.04, s * 0.947, 5.796, 0.724)
}

// Alternating links on the stowed falls in P10 and the Graph meal photo.
function chain(m: Compartment, x: number, s: number, n: number) {
  for (let k = 0; k <= n; k++) {
    const a = (Math.PI * k) / n
    const g = new T.TorusGeometry(0.018, 0.004, 5, 12).scale(0.69, 1.18, 1)
    if (k % 2) g.rotateY(1.36)
    const u = (2 * k) / n - 1
    m.add(c.iron, g.rotateZ(0.62 * u), [
      x - 0.107 * Math.cos(a),
      -0.571 - 0.012 * n * (1 - Math.abs(u)),
      s * 0.512,
    ])
  }
}

function overhead(m: Compartment) {
  // Closed loading scuttle beneath the crown. The exact rake and
  // coaming depth cannot be read from the arrangement sheet.
  const u = 13.765,
    v = 0.142
  const neck = new T.CylinderGeometry(0.376, 0.376, 0.21, 64)
  const p = neck.attributes.position
  for (let i = 0; i < p.count; i++) {
    if (p.getY(i) < 0) continue
    const section = pressureSection(p.getX(i) + u)!
    p.setY(
      i,
      0.1 + section.centerY + Math.sqrt((section.radius - 0.019) ** 2 - (p.getZ(i) + v) ** 2),
    )
  }
  neck.computeVertexNormals()
  m.add(c.casting, neck, [u, -0.1, v])
  m.ring(c.iron, [u, -0.208, v], 0.33, 0.016)
  m.post(c.chalk, u, -0.226, v, 0.028, 0.308, 0.308, 48)
  m.ring(c.rib, [u, -0.229, v], 0.248, 0.012)
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8
    m.post(c.zinc, u + 0.355 * Math.cos(a), -0.22, v + 0.355 * Math.sin(a), 0.018, 0.013, 0.013, 6)
  }
  for (const a of sides)
    run(
      m,
      c.iron,
      0.014,
      [u - 0.094, -0.218, v + a * 0.133],
      [u - 0.094, -0.276, v + a * 0.133],
      [u + 0.094, -0.276, v + a * 0.133],
      [u + 0.094, -0.218, v + a * 0.133],
    )
  // P10. Transverse hangers, travelling strongbacks and retained blocks.
  for (const x of [14.32, 16.09, 18.03, 19.866]) {
    m.round(c.chalk, [x, -0.363, 0], [0.12, 0.086, 1.598], 0.009)
    m.box(c.casting, [x, -0.409, 0], [0.175, 0.016, 1.588])
    for (const s of sides) {
      const crown = pressureSection(x)!
      for (const z of [0.42, 0.695]) {
        const top = crown.centerY + Math.sqrt((crown.radius - 0.019) ** 2 - z * z)
        m.post(c.casting, x, -0.331, s * z, top + 0.331, 0.022)
        m.post(c.iron, x, -0.329, s * z, 0.026, 0.048)
      }

      m.round(c.casting, [x, -0.442, s * 0.497], [0.252, 0.066, 0.189])
      for (const a of sides) m.axial(c.zinc, [x + a * 0.081, -0.414, s * 0.49], 0.038, 0.044)
    }
  }
  for (const s of sides) {
    const z = s * 0.516
    m.box(c.casting, [17.117, -0.538, z], [6.21, 0.148, 0.075])
    for (const y of [-0.609, -0.471]) m.box(c.zinc, [17.117, y, z], [6.22, 0.018, 0.144])
    for (let i = 0; i < 18; i++) {
      const x = 14.232 + i * 0.339
      face(m, [x, -0.539, z - s * 0.036], s < 0 ? Math.PI : 0).pin(c.iron, 0, 0, 0, 0.014, 0.017, 6)
      if (i % 4 === 0) {
        m.box(c.black, [x + 0.148, -0.537, z - s * 0.04], [0.202, 0.063, 0.009])
        for (let k = 0; k < 3; k++)
          m.box(
            c.tin,
            [x + 0.148, -0.521 - 0.014 * k, z - s * 0.046],
            [0.14 - 0.009 * k, 0.004, 0.004],
          )
      }
    }
    for (const x of s < 0 ? [14.84, 17.794, 19.64] : [15.48, 18.279]) {
      const station = face(m, [x, -0.539, z - s * 0.039], s < 0 ? Math.PI : 0)
      station.pin(c.casting, 0, 0, 0, 0.068, 0.097, 28)
      station.rim(c.zinc, 0.067, 0.078, 0.009)
      station.pin(c.bronze, 0, 0, 0.069, 0.091, 0.032, 8)
      chain(m, x, s, x > 18 ? 16 : 23)
    }
    // Shoulder duct and cable rack. Terminate at the division and forward bend.
    const z0 = s * 0.898
    m.axial(c.rib, [16.769, -0.648, z0], 0.084, 6.898)
    for (let k = 0; k < 3; k++)
      m.axial(k ? c.insulation : c.copper, [16.769, -0.524 + k * 0.04, s * 0.777], 0.016, 6.898)
    for (const x of [13.369, 14.496, 15.622, 16.828, 17.936, 19.124, 20.089]) {
      m.axial(c.casing, [x, -0.648, z0], 0.094, 0.047)
      const top = pressureSection(x)!
      m.post(
        c.casing,
        x,
        -0.576,
        z0,
        top.centerY + Math.sqrt((top.radius - 0.023) ** 2 - 0.898 ** 2) + 0.576,
        0.018,
      )
      m.rod(c.iron, [x, -0.594, z0], [x, -0.566, s * 0.744], 0.012)
      m.post(c.iron, x, -0.573, s * 0.744, 0.154, 0.012)
    }
    for (const x of [13.325, 20.199]) {
      m.round(c.casing, [x, -0.584, s * 0.823], [0.159, 0.356, 0.329])
      for (let i = 0; i < 6; i++)
        m.box(c.zinc, [x, -0.702 + i * 0.042, s * 0.655], [0.111, 0.013, 0.018])
    }
  }
}

export function foreBerths(m: Compartment) {
  for (const s of sides) {
    lining(m, s)
    f.bays.forEach((x, j) =>
      f.tiers.forEach((_, i) =>
        berth(m, x, s, i, s > 0 ? [9, 10, 8, 11, 7, 6][2 * j + i] : 2 * j + i),
      ),
    )
  }
  overhead(m)
  provisions(m)
}
