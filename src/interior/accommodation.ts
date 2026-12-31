import * as T from 'three'
import { accommodation as a } from '../config/dimensions.ts'
import { Compartment, c } from './Compartment.ts'
import { face, run, handle } from './fittings.ts'
import { bag, pad } from './foreBerths.ts'
import { tin, crate } from './stores.ts'
import { ledger, books, locker, signs, sole, stool, lining } from './joinery.ts'
import { privacy } from './privacy.ts'
import { signals } from './signals.ts'

// Port transoms are single. Opposite the wardroom and on both sides of
// the chiefs' space the upper tier has the light upright guard of P14.
function berths(m: Compartment, lo: number, hi: number, s: number, k: number, single = false) {
  const x = (lo + hi) / 2,
    l = hi - lo - 0.083,
    z = s * (single ? 1.206 : 1.041),
    edge = z - s * 0.296
  locker(m, x, sole + 0.14, edge, l, 0.278, 0.586, 3)
  for (const y of single ? [a.lower] : [a.lower, a.upper]) {
    const upper = y === a.upper
    m.round(c.trim, [x, y - 0.031, z], [l, 0.073, 0.597], 0.012)
    m.round(c.board, [x, y - 0.014, edge], [l, 0.082, 0.025], 0.006)
    for (const t of signs) {
      const u = x + t * (l / 2 - 0.038)
      m.rod(c.iron, [u, y - 0.034, edge], [u, y - 0.034, s * 1.511], 0.018)
      if (upper) m.post(c.tin, u, a.lower - 0.042, edge, a.upper - a.lower + 0.331, 0.014)
    }
    const id = k + (upper ? 1 : 0),
      head = [1, 4, 7].includes(id) ? -1 : 1
    pad(m, single ? c.leather : c.ticking, [x, y + 0.062, z], [l - 0.046, 0.116, 0.562], id)
    if (single) {
      m.round(c.leather, [x, y + 0.276, s * 1.444], [l - 0.017, 0.32, 0.102], 0.05)
      for (let i = 0; i < 8; i++)
        face(m, [x - l * 0.415 + i * l * 0.118, y + 0.281, s * 1.394], Math.PI).pin(
          c.trim,
          0,
          0,
          0,
          0.008,
          0.009,
        )
    } else {
      pad(
        m,
        id % 3 ? c.linen : c.canvas,
        [x + (l / 2 - 0.254) * head, y + 0.173, z],
        [0.387, 0.127, 0.444],
        id,
      )
      pad(
        m,
        [c.wool, c.navy, c.blanket, c.canvas][id % 4],
        [x - 0.18 * head, y + 0.151, z],
        [id % 3 ? 1.174 : 0.828, 0.081, 0.548],
        id,
      )
    }
    if (!upper && !single) {
      const u = x + (k === 4 ? 0.006 : -0.046)
      const cloth = new T.PlaneGeometry(1, 1, 32, 20),
        p = cloth.attributes.position
      for (let j = 0; j < p.count; j++) {
        const b = p.getX(j),
          t = 0.5 - p.getY(j)
        const v = Math.min(1, t * 1.6),
          d = Math.max(0, t - 0.625) / 0.375
        const wave = Math.sin(33 * b + 6 * t + k) + 0.56 * Math.cos(52 * b + 0.7 * k)
        p.setXYZ(
          j,
          b * 0.559 + 0.015 * Math.sin(4 * t),
          0.223 -
            0.004 * v -
            0.355 * d +
            0.008 * wave * (1 - d) -
            0.004 * Math.pow(b * 2, 10) -
            0.004 * Math.pow(1 - v, 8),
          s * (0.976 - 0.286 * v - 0.027 * Math.sin(d * 1.576) + 0.012 * wave * d),
        )
      }
      cloth.computeVertexNormals()
      m.add(k === 4 ? c.blanket : c.wool, cloth, [u, y, 0])
    }
    if (upper) {
      m.axial(c.trim, [x, y + 0.263, edge], 0.022, l)
      for (let i = -2; i <= 2; i++) m.post(c.tin, x + i * 0.281, y, edge, 0.262, 0.009)
    }
    if (k === 0) {
      pad(m, c.linen, [x - 0.693, y + 0.184, z + 0.027], [0.345, 0.132, 0.391], 3)
      pad(m, c.navy, [x + 0.152, y + 0.156, z + 0.044], [1.195, 0.093, 0.443], 1)
      pad(m, c.wool, [x + 0.531, y + 0.214, z + 0.045], [0.423, 0.056, 0.431], 2)
    } else if (k === 1) bag(m, x - 0.498, y + 0.125, z + 0.065, 4)
    else if (!upper && k !== 4) bag(m, x - 0.266 * head, y + 0.195, z + s * 0.106, id)
    else {
      for (let i = 0; i < 2; i++)
        pad(
          m,
          i ? c.linen : c.wool,
          [x - (upper ? 0.327 : 0.49) * head, y + 0.216 + i * 0.042, z],
          [0.322 - i * 0.023, 0.05, 0.387],
          i + id,
        )
    }
  }
}

function captain(m: Compartment) {
  berths(m, a.captain, a.ward, -1, 0, true)
  const x = 8.146,
    z = -0.65,
    y = -1.144
  // P16. Writing ledge looking forward, with cupboard leaves and notice
  // above. Keep the transom to the left and the entrance behind the seat.
  m.block(x, z, 0.552, 0.49)
  m.round(c.trim, [x, y - 0.032, z], [0.546, 0.064, 0.49])
  m.box(c.leather, [x, y + 0.002, z], [0.446, 0.006, 0.427])
  for (const u of [-0.842, -0.439])
    m.rod(c.iron, [8.423, y - 0.399, u], [7.916, y - 0.057, u], 0.021)
  m.box(c.oak, [8.335, -0.674, z], [0.164, 0.69, 0.49])
  for (const t of signs) {
    const v = z + t * 0.121
    m.round(c.board, [8.241, -0.641, v], [0.027, 0.558, 0.228], 0.007)
    m.axial(c.brass, [8.207, -0.695, z + t * 0.038], 0.016, 0.06)
    for (const h of [-0.81, -0.485]) m.box(c.tin, [8.222, h, z + t * 0.22], [0.013, 0.04, 0.025])
  }
  m.box(c.linen, [8.222, -0.568, z - 0.13], [0.005, 0.236, 0.162])
  for (let i = 0; i < 12; i++)
    m.box(c.wool, [8.218, -0.497 - i * 0.014, z - 0.126], [0.004, 0.002, 0.116 - (i % 4) * 0.009])
  ledger(m, 8.037, y + 0.006, z + 0.043)
  m.rod(c.trim, [8.175, y + 0.034, -0.835], [8.175, y + 0.034, -0.454], 0.017)
  for (const u of [-0.834, -0.454]) m.post(c.brass, 8.175, y, u, 0.046, 0.013)
  stool(m, 7.566, -0.605)
  locker(m, 7.43, -0.756, -1.133, 1.847, 0.305, 0.098, 4)
  for (const u of [6.572, 8.28]) m.rod(c.iron, [u, -0.924, -1.218], [u, -0.924, -1.51], 0.017)
  m.box(c.trim, [7.409, -0.924, -1.226], [1.815, 0.032, 0.284])
  books(m, 6.792, -0.907, -1.002, 8)
  m.box(c.oak, [6.902, -0.926, -1.018], [0.49, 0.041, 0.244])
  handle(m, 6.902, -0.926, -0.899, 1, 0.385)
  // A coat hanging on the aft screen.
  const u = 6.556
  m.axial(c.brass, [6.522, -0.506, -0.656], 0.012, 0.124)
  m.rim(c.leather, [u, -0.532, -0.656], 0.034, 0.006)
  const jacket = new T.LatheGeometry(
    [
      [0.024, 0],
      [0.137, 0.017],
      [0.126, 0.414],
      [0.175, 0.54],
      [0.081, 0.588],
      [0.049, 0.637],
      [0.035, 0.624],
    ].map(([r, y]) => new T.Vector2(r, y)),
    36,
  )
  const p = jacket.attributes.position
  for (let i = 0; i < p.count; i++) {
    const v = p.getZ(i),
      h = p.getY(i)
    p.setX(i, p.getX(i) * 0.345 + 0.011 * Math.sin(v * 89 + h * 4))
  }
  jacket.computeVertexNormals()
  m.add(c.navy, jacket, [u, -1.178, -0.656])
  for (const t of signs)
    run(
      m,
      c.navy,
      0.046,
      [u, -0.646, -0.656 + t * 0.122],
      [u + 0.036, -0.781, -0.656 + t * 0.143],
      [u + 0.073, -1.095, -0.656 + t * 0.087],
    )
  for (let i = 0; i < 5; i++) m.axial(c.iron, [u + 0.049, -0.708 - 0.084 * i, -0.659], 0.009, 0.013)
  m.block(u, -0.656, 0.268, 0.397)
}

function wardroom(m: Compartment) {
  berths(m, a.ward, a.chiefs, -1, 1, true)
  berths(m, a.opposite, a.chiefs, 1, 2)
  locker(m, 9.519, -0.76, -1.119, 2.031, 0.317, 0.113, 4)
  for (const u of [8.566, 10.469]) m.rod(c.iron, [u, -0.929, -1.218], [u, -0.929, -1.51], 0.017)
  m.box(c.trim, [9.519, -0.929, -1.227], [2.028, 0.025, 0.282])
  // Transom seat opposite the pair of folding bunks.
  const x = 9.546,
    y = -1.151,
    z = -0.639
  m.block(x, z, 1.24, 0.525)
  m.round(c.trim, [x, y - 0.039, z], [1.238, 0.077, 0.521])
  m.round(c.board, [x, y - 0.008, z], [1.217, 0.027, 0.495], 0.01)
  for (const t of signs) {
    m.post(c.casing, x + t * 0.409, sole, z, y - sole - 0.057, 0.033)
    m.post(c.iron, x + t * 0.409, sole, z, 0.021, 0.078)
    m.axial(c.trim, [x, y + 0.012, z + t * 0.238], 0.012, 1.183)
    for (const u of signs) m.post(c.brass, x + t * 0.556, y, z + u * 0.236, 0.026, 0.013)
  }
  ledger(m, x + 0.159, y + 0.006, z)
  for (const t of signs) {
    const u = x + t * 0.457
    m.post(c.chalk, u, y + 0.006, z, 0.086, 0.041, 0.046, 28)
    m.post(c.leather, u, y + 0.091, z, 0.002, 0.04)
    m.ring(c.casing, [u, y + 0.093, z], 0.045, 0.003)
    m.add(c.chalk, new T.TorusGeometry(0.024, 0.005, 6, 24), [u + 0.052, y + 0.053, z])
  }
  // A few volumes behind a retaining bar under the locker.
  books(m, 9.788, -0.914, -1.007, 6)
  m.box(c.board, [9.878, -0.928, -1.053], [0.327, 0.033, 0.236])
  handle(m, 9.878, -0.922, -0.94, 1, 0.267)
  m.round(c.oak, [9.28, y + 0.031, z], [0.229, 0.052, 0.177], 0.007)
  m.box(c.linen, [9.28, y + 0.058, z], [0.195, 0.004, 0.142])
  m.axial(c.brass, [9.28, y + 0.065, z], 0.006, 0.145)
  locker(m, 8.866, -1.498, 0.354, 0.315, 0.781, 0.337, 1)
  locker(m, 10.282, -1.498, 0.354, 0.449, 0.781, 0.337, 1)
}

function chiefs(m: Compartment) {
  for (const s of signs) {
    berths(m, a.chiefs, a.stores, s, s < 0 ? 4 : 6)
    const x = s < 0 ? 10.87 : 12.196
    locker(m, x, -1.223, s * 0.385, 0.422, 1.322, 0.302, 1)
    locker(m, s < 0 ? 12.206 : 10.841, -1.629, s * 0.391, 0.392, 0.518, 0.296, 1)
  }
  // Selected personal kit on top of a locker, inside the rail.
  pad(m, c.navy, [12.194, -1.324, -0.548], [0.345, 0.103, 0.267], 1)
  pad(m, c.canvas, [12.206, -1.249, -0.555], [0.312, 0.063, 0.251], 6)
}

// German arrangement plan, port of the offset door. The plan identifies
// the switch bay, but the closed steel cover and hardware are reconstructed.
function batterySwitchBay(m: Compartment) {
  const x = 6.1,
    z = -1.22
  m.block(x, z, 0.62, 0.72)
  m.box(c.iron, [x, sole + 0.044, z], [0.586, 0.088, 0.588])
  m.round(c.casing, [x, sole + 0.759, z], [0.616, 1.35, 0.612], 0.016)
  m.round(c.iron, [x, sole + 0.759, -0.916], [0.578, 1.295, 0.022], 0.008)
  for (const side of signs) {
    const u = x + side * 0.142
    m.round(c.sage, [u, sole + 0.759, -0.897], [0.278, 1.28, 0.022], 0.007)
    m.round(c.rib, [u, sole + 0.759, -0.885], [0.214, 1.19, 0.009], 0.004)
    for (const rise of [0.26, 0.761, 1.26]) {
      const hinge = x + side * 0.286
      m.post(c.iron, hinge, sole + rise - 0.041, -0.89, 0.082, 0.009)
      m.box(c.casing, [hinge - side * 0.018, sole + rise, -0.885], [0.035, 0.033, 0.006])
    }
    const latch = x + side * 0.061
    for (const rise of [0.756, 0.884])
      m.rod(c.nickel, [latch, sole + rise, -0.881], [latch, sole + rise, -0.849], 0.008)
    m.post(c.iron, latch, sole + 0.747, -0.849, 0.146, 0.011)
  }
}

function washroom(m: Compartment) {
  const x = 12.812,
    z = -1.144
  m.block(x, z, 0.612, 0.652)
  m.post(c.casting, x, sole, z, -1.706 - sole, 0.142, 0.064)
  m.post(c.iron, x, sole, z, 0.032, 0.172)
  m.post(c.iron, x, -1.719, z, 0.028, 0.071)
  const bowl = new T.LatheGeometry(
    [
      [0, 0],
      [0.053, 0],
      [0.106, 0.027],
      [0.129, 0.117],
      [0.194, 0.223],
      [0.203, 0.249],
      [0.196, 0.26],
      [0.169, 0.26],
      [0.156, 0.243],
      [0.105, 0.143],
      [0.088, 0.082],
      [0, 0.066],
    ].map(([r, h]) => new T.Vector2(r, h)),
    36,
  )
  m.add(c.chalk, bowl.scale(0.867, 1, 1.12), [x, -1.705, z])
  m.add(
    c.leather,
    new T.TorusGeometry(0.187, 0.022, 10, 48).rotateX(Math.PI / 2).scale(0.86, 0.674, 1.145),
    [x, -1.43, z],
  )
  const u = x + 0.243
  m.post(c.sage, u, sole, z - 0.168, 0.637, 0.061)
  for (const y of [-1.796, -1.449, -1.278]) m.post(c.iron, u, y, z - 0.168, 0.025, 0.069)
  run(
    m,
    c.copper,
    0.017,
    [u, -1.312, z - 0.168],
    [u, -1.312, z + 0.049],
    [u, -1.755, z + 0.035],
    [x, -1.755, z + 0.035],
  )
  m.rod(c.iron, [u, -1.268, z - 0.168], [u, -1.115, -0.867], 0.015)
  m.rod(c.black, [u, -1.12, -0.901], [u, -1.09, -0.779], 0.023)
  sanitaryControl(m, u, z)
  // Small side basin and tap on the aft partition.
  const bx = 12.68,
    bz = -0.733,
    lip = -1.127
  m.block(bx, bz, 0.267, 0.326)
  // The shelf supports the flat foot, with the waste below the inner floor.
  const basin = new T.LatheGeometry(
    [
      [0, -0.103],
      [0.06, -0.103],
      [0.093, -0.086],
      [0.123, -0.056],
      [0.144, -0.012],
      [0.145, 0],
      [0.135, 0],
      [0.132, -0.013],
      [0.114, -0.048],
      [0.084, -0.077],
      [0.045, -0.09],
      [0, -0.09],
    ].map(([r, h]) => new T.Vector2(r, h)),
    40,
  )
  m.add(c.chalk, basin.scale(0.84, 1, 1.06), [bx, lip, bz])
  m.add(c.tin, new T.TorusGeometry(0.14, 0.007, 8, 40).rotateX(Math.PI / 2).scale(0.84, 1, 1.06), [
    bx,
    lip,
    bz,
  ])
  m.round(c.rib, [12.566, lip - 0.116, bz], [0.156, 0.026, 0.119], 0.005)
  m.post(c.nickel, bx, lip - 0.091, bz, 0.005, 0.027)
  m.post(c.iron, bx, lip - 0.086, bz, 0.002, 0.016)
  run(
    m,
    c.nickel,
    0.012,
    [12.489, -1.071, bz],
    [12.52, -1.071, bz],
    [12.52, -0.969, bz],
    [bx, -0.969, bz],
    [bx, -0.995, bz],
  )
  run(m, c.copper, 0.019, [bx, lip - 0.103, bz], [bx, -1.352, bz], [12.482, -1.352, bz])
  m.round(c.trim, [12.848, -0.947, -1.2938], [0.44, 0.304, 0.086])
  m.box(c.tin, [12.848, -0.947, -1.246], [0.386, 0.259, 0.014])
  for (const u of [12.675, 13.014]) m.rod(c.iron, [u, -1.032, -1.33], [u, -1.032, -1.508], 0.021)
}

function sanitaryControl(m: Compartment, u: number, z: number) {
  // Triton pump toilet, manual B, auxiliary machinery. Model the wall
  // control separately from the pump body and its hand lever at the pan.
  const axis = -0.793,
    center = -0.917
  m.round(c.casing, [13.18, center, axis], [0.022, 0.183, 0.136], 0.01)
  for (const h of signs)
    for (const side of signs)
      m.rod(
        c.nickel,
        [13.17, center + 0.074 * h, axis + 0.049 * side],
        [13.162, center + 0.074 * h, axis + 0.049 * side],
        0.007,
        0.007,
        6,
      )
  // Shouldered valve casting, bolted bonnet and a short selector.
  m.axial(c.sage, [13.133, center, axis], 0.051, 0.077)
  m.axial(c.casing, [13.096, center, axis], 0.062, 0.015)
  m.axial(c.sage, [13.084, center, axis], 0.048, 0.01)
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3
    const h = center + 0.055 * Math.cos(angle),
      v = axis + 0.055 * Math.sin(angle)
    m.rod(c.iron, [13.09, h, v], [13.083, h, v], 0.005, 0.005, 6)
  }
  m.axial(c.bronze, [13.068, center, axis], 0.024, 0.026)
  m.axial(c.nickel, [13.048, center, axis], 0.01, 0.016)
  m.axial(c.brass, [13.037, center, axis], 0.016, 0.014)
  m.rod(c.bronze, [13.037, center, axis], [13.037, center + 0.039, axis + 0.072], 0.009, 0.007)
  m.rod(
    c.black,
    [13.037, center + 0.036, axis + 0.066],
    [13.037, center + 0.066, axis + 0.122],
    0.011,
    0.014,
    16,
  )
  // Route the small connection behind the hand grip, clear of the mirror.
  m.post(c.bronze, 13.131, center - 0.076, axis, 0.033, 0.016, 0.016, 6)
  run(
    m,
    c.copper,
    0.008,
    [13.131, center - 0.073, axis],
    [13.108, -1.06, axis],
    [13.108, -1.06, -1.202],
    [13.131, -1.323, -1.202],
    [13.131, -1.323, z - 0.168],
    [u, -1.323, z - 0.168],
  )
  for (const v of [-0.879, -1.137]) {
    m.axial(c.casing, [13.154, -1.06, v], 0.007, 0.074)
    m.rod(c.iron, [13.108, -1.06, v - 0.007], [13.108, -1.06, v + 0.007], 0.012)
  }
  m.axial(c.iron, [u, -1.268, z - 0.168], 0.027, 0.145)
  for (const side of signs) m.axial(c.bronze, [u + 0.069 * side, -1.268, z - 0.168], 0.017, 0.015)
  m.block(13.095, -0.973, 0.181, 0.641)
}

function provisionStore(m: Compartment) {
  const x = 12.803
  m.block(x, 1.038, 0.629, 0.939)
  for (const u of [x - 0.278, x + 0.278])
    for (const v of [0.703, 1.34]) m.post(c.iron, u, sole, v, v > 1 ? 1.12 : 1.53, 0.019)
  for (const u of [x - 0.278, x + 0.278])
    m.rod(c.iron, [u, -0.871, 0.705], [u, -0.871, 1.34], 0.015)
  for (let i = 0; i < 4; i++) {
    const y = sole + 0.037 + i * 0.348
    m.box(c.trim, [x, y - 0.018, i === 3 ? 0.872 : 1.033], [0.594, 0.036, i === 3 ? 0.433 : 0.746])
    if (i < 2) crate(m, x, y, 0.952, i)
    if (i === 2) {
      for (let j = 0; j < 4; j++) {
        tin(m, x - 0.197 + 0.132 * j, y, 0.789, j)
        tin(m, x - 0.197 + 0.132 * j, y + (j % 3 === 1 ? 0.124 : 0.144), 0.789, j + 1)
      }
      for (let j = 0; j < 3; j++) {
        const u = x - 0.177 + 0.166 * j
        m.post(c.glass, u, y, 1.003, 0.181, 0.05)
        m.post(c.glass, u, y + 0.18, 1.003, 0.051, 0.05, 0.023)
        m.post(c.glass, u, y + 0.23, 1.003, 0.052, 0.023)
        m.post(c.trim, u, y + 0.279, 1.003, 0.022, 0.019)
        m.post(c.linen, u, y + 0.043, 1.003, 0.082, 0.051)
      }
    }
    if (i === 3) {
      for (const j of signs) {
        const u = x + j * 0.124
        m.round(j > 0 ? c.sack : c.straw, [u, y + 0.114, 0.863], [0.219, 0.227, 0.257], 0.038)
        run(
          m,
          c.rope,
          0.005,
          [u, y + 0.003, 0.734],
          [u, y + 0.202, 0.734],
          [u, y + 0.23, 0.766],
          [u, y + 0.23, 0.962],
          [u, y + 0.201, 0.994],
          [u, y + 0.003, 0.994],
        )
      }
    }
    for (const h of [0.076, 0.146]) m.axial(c.iron, [x, y + h, 0.697], 0.008, 0.569)
  }
}

export function forwardQuarters(m: Compartment) {
  lining(m)
  signals(m)
  batterySwitchBay(m)
  captain(m)
  wardroom(m)
  chiefs(m)
  for (const s of signs) {
    // Narrow framed entrances. Panel returns leave the cross passage open.
    const z = s * 0.515
    for (const u of [12.543, 13.082]) {
      m.block(u, z, 0.089, 0.063)
      m.round(c.trim, [u, -1.058, z], [0.091, 1.667, 0.061])
    }
    m.box(c.oak, [12.815, -0.252, z], [0.624, 0.116, 0.048])
    m.box(c.tin, [12.815, sole + 0.011, z], [0.602, 0.019, 0.05])
  }
  privacy(m)
  washroom(m)
  provisionStore(m)
}
