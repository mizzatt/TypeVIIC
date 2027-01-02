import * as T from 'three'
import { face } from './fittings.ts'
import {
  boat,
  instruments,
  passage,
  pressureAft,
  pressureForward,
  frames,
  towerRadii,
} from '../config/dimensions.ts'
import { strip } from '../submarine/loft.ts'
import type { Point } from '../submarine/parts.ts'
import { c, Compartment } from './Compartment.ts'
import { floor, openings, pressureSection } from './layout.ts'

const hatch = boat.access.hatch,
  tau = 2 * Math.PI
function arc(x: number, inset: number, relief = 0) {
  const { radius, centerY } = pressureSection(x)!
  const r = Math.max(0, radius - inset)
  const cut = Math.sqrt(Math.max(0, 0.325 ** 2 - (x - hatch.x) ** 2))
  const start = cut || relief ? Math.asin(Math.max(cut, relief) / r) : 0
  return Array.from({ length: 97 }, (_, i): Point => {
    const a = start + ((tau - 2 * start) * i) / 96
    return [x, centerY + r * Math.cos(a), r * Math.sin(a)]
  })
}
export function shell(m: Compartment) {
  const xs = [pressureAft, pressureForward]
  for (let x = -25.85; x < 24.6; x += Math.abs(x) > 23.6 ? 0.04 : 0.25) xs.push(x)
  for (let i = 0; i <= 40; i++) xs.push(hatch.x + 0.325 * Math.cos((i * Math.PI) / 40))
  strip(
    m,
    xs.sort((a, b) => a - b).map((x) => arc(x, 0.024)),
    c.enamel,
  )
  // ONI II.B.2 section dimensions. Interrupt at pressure straps and trunk.
  for (let i = 0; i < 82; i++) {
    const x = -15.1 + (i - 16.5) * frames.pitch
    if (openings.some((d) => Math.abs(x - d.x - d.dish) < 0.15) || Math.abs(x - hatch.x) < 0.39)
      continue
    // Return each interrupted web against the optical gland.
    const atWell = Math.abs(x - instruments.attack.x) < 0.467
    const offset = x - (atWell ? instruments.attack.x : instruments.search.x)
    const relief = Math.sqrt(Math.max(0, (atWell ? 0.445 : 0.189) ** 2 - offset ** 2))
    strip(m, [arc(x, 0.022, relief), arc(x, frames.depth, relief)], c.rib)
    strip(
      m,
      [
        arc(x - frames.bulb / 2, frames.depth, relief),
        arc(x + frames.bulb / 2, frames.depth, relief),
      ],
      c.enamel,
    )
  }
  // End each run at the division. Carry the margins out to the curved shell.
  const edges = [-23.7, ...openings.map((d) => d.x)]
  for (let j = 1; j < edges.length; j++) {
    const a = edges[j - 1],
      b = edges[j],
      n = Math.ceil((b - a) / 0.71),
      l = (b - a) / n
    const timber = j === 3 || j > 4,
      y = floor((a + b) / 2)
    const cross = (x: number, inset: number, top: number): Point[] => {
      const { radius, centerY } = pressureSection(x)!
      const z = Math.sqrt((radius - inset) ** 2 - (top - centerY) ** 2)
      return [
        [x, top, -z],
        [x, top, z],
      ]
    }
    for (let i = 0; i < n; i++) {
      const x0 = a + i * l,
        x1 = x0 + l,
        x = (x0 + x1) / 2
      // G frame 14. The flat runs *between* the armatures. Return
      // the steel lip into the machinery well, with a back plate below.
      const well = j === 1 && x > -19.95 && x < -15.6
      const back = y - (well ? 0.59 : 0.013)
      strip(m, [cross(x0, 0.022, back), cross(x1, 0.022, back)], c.black)
      if (well)
        for (const u of [x0, x1]) {
          if ((u === x0 && x - l < -19.95) || (u === x1 && x + l > -15.6))
            strip(m, [cross(u, 0.024, y), cross(u, 0.024, back)], c.casting)
        }
      for (const sign of [-1, 1]) {
        const row = (u: number): Point[] => [
          [u, y, sign * 0.004],
          [u, y, sign * (well ? 0.411 : cross(u, 0.024, y)[1][2])],
        ]
        strip(m, [row(x0 + 0.002), row(x1 - 0.002)], timber ? c.planks : c.deck)
        if (well) {
          m.box(c.casting, [x, y - 0.295, sign * 0.409], [l, 0.59, 0.026])
          m.box(c.nickel, [x, y + 0.003, sign * 0.402], [l, 0.016, 0.031])
        }
        m.box(c.iron, [x, y - 0.002, sign * 0.371], [l - 0.006, 0.008, 0.017])
        for (const dx of [-0.39, 0.39]) {
          m.post(c.iron, x + l * dx, y, sign * 0.33, 0.002, 0.014)
          m.post(c.nickel, x + l * dx, y + 0.002, sign * 0.33, 0.003, 0.008, undefined, 6)
        }
      }
    }
  }
}
type Opening = (typeof openings)[number]
function contour(path: T.Path, d: Opening, extra: number, reverse = false) {
  const w = d.w / 2 + extra,
    h = d.h / 2 + extra
  if (d.round) path.absarc(d.z, d.y, w, 0, tau, reverse)
  else {
    const r = 0.09 + extra
    for (let j = 0; j < 4; j++) {
      const i = reverse ? 3 - j : j
      const a = ((i + Number(reverse)) * Math.PI) / 2
      path.absarc(
        d.z + ([1, 2].includes(i) ? -1 : 1) * (w - r),
        d.y + (i < 2 ? 1 : -1) * (h - r),
        r,
        a,
        a + ((reverse ? -1 : 1) * Math.PI) / 2,
        reverse,
      )
    }
    path.closePath()
  }
}
function slab(
  m: Compartment,
  d: Opening,
  outer: number | null,
  inner: number | null,
  thick: number,
  color: number,
) {
  const path = new T.Shape()
  if (outer === null) {
    const { centerY, radius } = pressureSection(d.x + d.dish)!
    path.absarc(0, centerY, radius - 0.028, 0, tau, false)
  } else contour(path, d, outer)
  if (inner !== null) {
    const hole = new T.Path()
    contour(hole, d, inner, true)
    path.holes.push(hole)
  }
  const g = new T.ExtrudeGeometry(path, {
    depth: thick,
    bevelEnabled: false,
    curveSegments: 32,
  }).rotateY(-Math.PI / 2)
  m.add(color, g, [d.x + thick / 2, 0, 0])
}
export function bulkhead(m: Compartment, d: Opening) {
  if (d.round) {
    const wall = pressureSection(d.x + d.dish)!
    m.rim(c.rib, [d.x + d.dish, wall.centerY, 0], wall.radius - 0.068, 0.048)
    // Ease the return out from the offset throat to the circular hull strap.
    for (const side of [-1, 1]) {
      const end = pressureSection(d.x + d.dish)!
      const bands = Array.from({ length: 17 }, (_, i) => {
        const t = i / 16,
          r = d.w / 2 + t * (end.radius - 0.025 - d.w / 2)
        return Array.from({ length: 73 }, (_, j): Point => {
          const a = (j * tau) / 72
          return [
            d.x + d.dish * t * t + side * 0.011,
            d.y + (end.centerY - d.y) * t + r * Math.cos(a),
            d.z * (1 - t) + r * Math.sin(a),
          ]
        })
      })
      strip(m, bands, c.enamel)
    }
  } else {
    slab(m, d, null, 0, 0.018, c.enamel)
    for (const side of [-1, 1])
      for (const sign of [-1, 1]) {
        const depth = pressureSection(d.x)!
        for (const z of [0.545, 1.018, 1.438]) {
          const low = floor(d.x + side * 0.024)
          const top = depth.centerY + Math.sqrt((depth.radius - 0.033) ** 2 - z * z)
          m.box(c.rib, [d.x + side * 0.042, (low + top) / 2, sign * z], [0.067, top - low, 0.027])
        }
      }
  }
  slab(m, d, 0.095, 0, 0.115, c.iron)
  slab(m, d, 0.08, 0.016, 0.14, c.sage)
  slab(m, d, 0.04, 0.009, 0.145, c.edge)
  const leaf = new Compartment()
  slab(leaf, d, -0.004, null, 0.068, c.sage)
  slab(m, d, 0.004, -0.005, 0.027, c.rubber)
  for (const s of [-1, 1]) {
    const x = d.x + s * 0.036
    if (d.round) {
      leaf.rim(c.nickel, [x, d.y, d.z], 0.35, 0.017)
      leaf.axial(c.casing, [x, d.y, d.z], 0.319, 0.034)
      const flange = face(leaf, [x, d.y, d.z], (-s * Math.PI) / 2)
      flange.rim(c.rib, 0.022, 0.296, 0.014)
      for (let i = 0; i < 12; i++) {
        const a = (i * tau) / 12
        flange.pin(c.iron, 0.374 * Math.cos(a), 0.374 * Math.sin(a), -0.005, 0.015, 0.012, 6)
        if (i % 2 === 0)
          leaf.rod(
            c.sage,
            flange.pos(0.06 * Math.cos(a), 0.06 * Math.sin(a), 0.02),
            flange.pos(0.293 * Math.cos(a), 0.293 * Math.sin(a), 0.02),
            0.014,
          )
      }
    } else {
      for (const h of [-0.54, 0, 0.54])
        for (const k of [-1, 1]) {
          const pivot: Point = [x + s * 0.036, d.y + h, d.z + 0.239 * k]
          leaf.axial(c.nickel, pivot, 0.026, 0.075)
          leaf.rod(c.iron, pivot, [pivot[0], pivot[1] - 0.034, pivot[2] + k * 0.085], 0.017)
          leaf.rod(c.black, pivot, [pivot[0], pivot[1] + 0.116, pivot[2] - 0.016 * k], 0.012)
        }
      for (let i = -1; i <= 1; i++)
        leaf.round(c.casing, [x, d.y + i * 0.45, d.z], [0.022, 0.33, 0.42])
    }
    leaf.axial(c.brass, [x, d.y, d.z], 0.052, 0.094)
    leaf.rod(c.black, [x + s * 0.05, d.y, d.z], [x + s * 0.05, d.y + 0.07, d.z - 0.19], 0.023)
    const hz = d.z + d.w / 2 + 0.035
    m.post(c.iron, d.x, d.y + s * 0.192 - 0.062, hz, 0.124, 0.042)
    leaf.box(c.rib, [d.x, d.y + s * 0.192, hz - 0.075], [0.087, 0.056, 0.152])
  }
  const hinge = new T.Group(),
    panel = leaf.batch()
  hinge.position.set(d.x, 0, d.z + d.w / 2 + 0.035)
  panel.position.copy(hinge.position).negate()
  hinge.add(panel)
  return hinge
}

export function towerShell(m: Compartment) {
  const { towerFloor: y, towerRailZ, trunkRailZ } = passage
  const wall = new T.Shape()
  // M A.II §4. Join the two circular arcs at their shared radial tangent.
  const { side, nose: r, plate, length, beam, forward, roof } = towerRadii
  const nose = forward - r
  const cy = side - beam / 2
  const theta = Math.acos(cy / (side - r))
  const cx = nose - (side - r) * Math.sin(theta)
  const half = beam / 2 - plate
  const ceiling = boat.bridge.platform - roof
  wall.absellipse(
    cx,
    0,
    cx - (forward - length) - plate,
    half,
    Math.PI / 2,
    (3 * Math.PI) / 2,
    false,
    0,
  )
  wall.absarc(cx, cy, side - plate, -Math.PI / 2, -Math.PI / 2 + theta, false)
  wall.absarc(nose, 0, r - plate, -Math.PI / 2 + theta, Math.PI / 2 - theta, false)
  wall.absarc(cx, -cy, side - plate, Math.PI / 2 - theta, Math.PI / 2, false)
  wall.closePath()
  const edge = wall.getPoints(28)
  strip(
    m,
    [y - 0.045, ceiling].map((h) => edge.map(({ x, y }): Point => [x, h, -y])),
    c.enamel,
  )
  const hole = new T.Path()
  hole.absarc(hatch.x, 0, hatch.radius, 0, tau, true)
  wall.holes.push(hole)
  m.add(
    c.deck,
    new T.ExtrudeGeometry(wall, { depth: 0.045, bevelEnabled: false }).rotateX(-Math.PI / 2),
    [0, y - 0.045, 0],
  )
  // The bridge already owns the top face. Give the cabin only its
  // underside and a short liner up to the closed cover, avoiding
  // coincident faces when both environments share the depth buffer.
  const underside = ceiling - 0.001
  m.add(c.rib, new T.ShapeGeometry(wall, 32).rotateX(-Math.PI / 2), [0, underside, 0])
  const top = boat.bridge.platform + hatch.lip - 0.03
  m.add(
    c.iron,
    new T.CylinderGeometry(
      hatch.radius - 0.001,
      hatch.radius - 0.001,
      top - underside,
      64,
      1,
      true,
    ),
    [hatch.x, (top + underside) / 2, 0],
  )
  for (const h of [y, ceiling]) m.ring(c.iron, [hatch.x, h, 0], 0.334, 0.03)
  // Return both edges to the shell instead of suspending a ribbon inside it.
  for (const h of [y + 0.098, ceiling - 0.17]) {
    strip(
      m,
      [
        [h, 1],
        [h, 0.976],
        [h + 0.053, 0.976],
        [h + 0.053, 1],
      ].map(([height, k]) => edge.map(({ x, y }): Point => [cx + (x - cx) * k, height, -y * k])),
      c.sage,
    )
  }
  // Inside returns, bolted hatch landings and exposed terminal plate.
  for (const h of [y + 0.014, ceiling - 0.014]) {
    for (let i = 0; i < 16; i++) {
      const a = (i * tau) / 16
      m.post(
        c.iron,
        hatch.x + 0.382 * Math.cos(a),
        h - 0.011,
        0.382 * Math.sin(a),
        0.02,
        0.012,
        0.012,
        6,
      )
    }
    m.ring(c.sage, [hatch.x, h, 0], 0.38, 0.018)
  }
  const low = floor(hatch.x) + passage.skirt
  m.add(c.sage, new T.CylinderGeometry(0.322, 0.322, y - low, 48, 1, true), [
    hatch.x,
    (y + low) / 2,
    0,
  ])
  m.ring(c.edge, [hatch.x, low, 0], 0.32, 0.016)
  for (const h of [low + 0.06, y - 0.206]) m.ring(c.iron, [hatch.x, h, 0], 0.329, 0.012)
  m.post(c.edge, hatch.x - 0.319, low, 0, y - low, 0.008)

  // Step outboard above the lower cover's swept radius. Return to
  // the coaming at the top without bringing a rung across the opening.
  const rungZ = (h: number) =>
    h < y
      ? trunkRailZ
      : h < 2.45
        ? towerRailZ
        : towerRailZ - ((towerRailZ - trunkRailZ) * (h - 2.45)) / (ceiling - 2.45)
  for (const s of [-1, 1]) {
    const x = hatch.x + s * 0.164
    m.post(c.casing, x, floor(x), trunkRailZ, 0.497 - floor(x), 0.023)
    m.post(c.casing, x, y, towerRailZ, 2.45 - y, 0.022)
    m.post(c.iron, x, y, towerRailZ, 0.063, 0.038)
    m.rod(c.casing, [x, 2.45, towerRailZ], [x, ceiling, trunkRailZ], 0.022)
    for (const h of [low + 0.065, 0.31, 0.922, 2.62]) {
      const z = h < 0.55 ? 0.281 : Math.sqrt((side - plate) ** 2 - (x - cx) ** 2) - cy
      m.rod(c.iron, [x, h, rungZ(h)], [x, h, z], 0.018)
      if (h > 0.55) m.rod(c.rib, [x, h, z - 0.039], [x, h, z], 0.041)
    }
  }
  for (let i = 0; i < 16; i++) {
    const h = -1.71 + i * 0.297
    if (i === 8) continue
    const z = rungZ(h)
    m.rod(c.nickel, [hatch.x - 0.165, h, z], [hatch.x + 0.165, h, z], 0.018)
    if (h > y) for (const s of [-1, 1]) m.axial(c.iron, [hatch.x + s * 0.145, h, z], 0.023, 0.032)
  }
  m.block(hatch.x, 0, 0.69, 0.69)
  m.block(hatch.x, 0, 0.68, 0.66, 'tower')
}

export function lid(y: number) {
  const m = new Compartment()
  m.post(c.casing, 0, -0.03, 0, 0.055, 0.34, 0.339, 48)
  m.ring(c.nickel, [0, -0.03, 0], 0.27, 0.018)
  m.post(c.brass, 0, -0.094, 0, 0.07, 0.04)
  m.ring(c.iron, [0, -0.095, 0], 0.16, 0.015)
  for (let i = 0; i < 6; i++) {
    const a = (i * tau) / 6
    m.rod(c.iron, [0, -0.095, 0], [0.16 * Math.cos(a), -0.095, 0.16 * Math.sin(a)], 0.009)
    if (i % 2 === 0) m.post(c.rib, 0.246 * Math.cos(a), -0.067, 0.246 * Math.sin(a), 0.04, 0.034)
  }
  // Moving knuckle lands on the same pivot as the leaf.
  const hinge = y < 1 ? 0.35 : -0.35
  for (const z of [-0.072, 0.072]) {
    m.box(c.casing, [hinge * 0.901, -0.024, z], [0.078, 0.036, 0.044])
    m.rod(c.nickel, [hinge, 0, z - 0.033], [hinge, 0, z + 0.033], 0.018)
  }
  const g = new T.Group(),
    mesh = m.batch()
  const offset = y < 1 ? -0.35 : 0.35
  mesh.position.x = offset
  g.position.set(hatch.x - offset, y, 0)
  g.add(mesh)
  return g
}
