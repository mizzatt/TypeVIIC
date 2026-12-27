import * as T from 'three'
import { boat, passage, pressureAft, pressureForward } from '../config/dimensions.ts'
import { strip } from '../submarine/loft.ts'
import type { Point } from '../submarine/parts.ts'
import { c, Compartment } from './Compartment.ts'
import { floor, openings, pressureSection } from './layout.ts'

const hatch = boat.access.hatch,
  tau = 2 * Math.PI
function arc(x: number, inset: number) {
  const { radius, centerY } = pressureSection(x)!
  const r = Math.max(0, radius - inset)
  const cut = Math.sqrt(Math.max(0, 0.325 ** 2 - (x - hatch.x) ** 2))
  const start = cut ? Math.asin(cut / r) : 0
  return Array.from({ length: 57 }, (_, i): Point => {
    const a = start + ((tau - 2 * start) * i) / 56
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
  // Sample bulb tees. Leave clear bands at divisions and penetrations.
  for (let i = 0; i <= 80; i++) {
    const x = -25.05 + i * 0.61
    if (openings.some((d) => Math.abs(x - d.x - d.dish) < 0.15) || Math.abs(x - hatch.x) < 0.39)
      continue
    strip(m, [arc(x, 0.022), arc(x, 0.169)], c.rib)
    strip(m, [arc(x - 0.032, 0.168), arc(x + 0.032, 0.168)], c.enamel)
  }
  const edges = [
    -24.05,
    ...openings.flatMap((d) => [d.x - 0.32, d.x, d.x + 0.32]),
    -6.42,
    -5.78,
    22.66,
  ].sort((a, b) => a - b)
  for (let j = 1; j < edges.length; j++) {
    const a = edges[j - 1],
      b = edges[j],
      count = Math.ceil((b - a) / 0.72)
    for (let i = 0; i < count; i++) {
      const x0 = a + ((b - a) * i) / count,
        x1 = a + ((b - a) * (i + 1)) / count,
        x = (x0 + x1) / 2
      const end = pressureSection(x0)!
      const width = Math.min(
        1.7,
        pressureSection(x)!.radius - 0.38,
        Math.sqrt((end.radius - 0.055) ** 2 - (floor(x0) - 0.1 - end.centerY) ** 2),
      )
      const board = x > 5.43 || (x < -1.46 && x > -6)
      const span = Math.hypot(x1 - x0, floor(x1) - floor(x0))
      const plate = (z: number, w: number, h: number, col: number, dy = 0) => {
        m.add(
          col,
          new T.BoxGeometry(span - (dy ? 0.004 : 0), h, w).rotateZ(
            Math.atan2(floor(x1) - floor(x0), x1 - x0),
          ),
          [x, floor(x) - h / 2 + dy, z],
        )
      }
      plate(0, 2 * width, 0.09, c.black)
      for (const s of [-1, 1]) {
        plate((s * width) / 2, width - 0.005, 0.024, board ? c.planks : c.deck, 0.012)
        plate(s * 0.377, 0.019, 0.012, board ? c.trim : c.iron, 0.016)
        for (const dx of [-0.23, 0.23])
          if (span > 0.53) m.post(c.iron, x + dx, floor(x + dx) + 0.011, s * 0.31, 0.003, 0.012)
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
  } else slab(m, d, null, 0, 0.035, c.enamel)
  slab(m, d, 0.095, 0, 0.115, c.iron)
  slab(m, d, 0.08, 0.016, 0.14, c.sage)
  slab(m, d, 0.04, 0.009, 0.145, c.edge)
  const leaf = new Compartment()
  slab(leaf, d, 0.026, null, 0.058, c.sage)
  for (const s of [-1, 1]) {
    const x = d.x + s * 0.036
    if (d.round) {
      leaf.rim(c.nickel, [x, d.y, d.z], 0.35, 0.017)
      leaf.axial(c.casing, [x, d.y, d.z], 0.28, 0.034)
    } else {
      for (let i = -1; i <= 1; i++)
        leaf.round(c.casing, [x, d.y + i * 0.45, d.z], [0.022, 0.33, 0.42])
    }
    leaf.axial(c.brass, [x, d.y, d.z], 0.052, 0.094)
    leaf.rod(c.black, [x + s * 0.05, d.y, d.z], [x + s * 0.05, d.y + 0.07, d.z - 0.19], 0.023)
    m.axial(c.iron, [d.x, d.y + s * 0.17, d.z + d.w / 2 + 0.03], 0.046, 0.17)
  }
  const hinge = new T.Group(),
    panel = leaf.batch()
  hinge.position.set(d.x, 0, d.z + d.w / 2 + 0.035)
  panel.position.copy(hinge.position).negate()
  hinge.add(panel)
  return hinge
}

export function towerShell(m: Compartment) {
  const { towerFloor: y } = passage
  const wall = new T.Shape()
  wall.moveTo(0.78, 0)
  wall.bezierCurveTo(0.78, -0.98, 1.92, -1.07, 3.17, -0.54)
  wall.bezierCurveTo(3.66, -0.34, 3.66, 0.34, 3.17, 0.54)
  wall.bezierCurveTo(1.92, 1.07, 0.78, 0.98, 0.78, 0)
  const edge = wall.getPoints(40)
  strip(
    m,
    [0.55, 3.06].map((h) => edge.map(({ x, y }): Point => [x, h, -y])),
    c.enamel,
  )
  const hole = new T.Path()
  hole.absarc(hatch.x, 0, hatch.radius, 0, tau, true)
  wall.holes.push(hole)
  for (const h of [y, 3.05]) {
    m.add(
      h === y ? c.deck : c.rib,
      new T.ExtrudeGeometry(wall, { depth: 0.045, bevelEnabled: false }).rotateX(-Math.PI / 2),
      [0, h - 0.045, 0],
    )
    m.ring(c.iron, [hatch.x, h, 0], 0.334, 0.03)
  }
  for (const h of [y + 0.098, 2.85]) {
    strip(
      m,
      [h, h + 0.065].map((height) => edge.map(({ x, y }): Point => [x, height, -y * 0.956])),
      c.sage,
    )
  }
  const low = floor(hatch.x) + passage.skirt
  m.add(c.sage, new T.CylinderGeometry(0.322, 0.322, y - low, 48, 1, true), [
    hatch.x,
    (y + low) / 2,
    0,
  ])
  m.ring(c.edge, [hatch.x, low, 0], 0.32, 0.016)
  for (const s of [-1, 1]) {
    const x = hatch.x + s * 0.164
    m.post(c.casing, x, floor(x), 0.248, 0.497 - floor(x), 0.023)
    m.post(c.casing, x, 0.776, 0.248, 2.236, 0.023)
    for (const h of [-1.72, -0.5, 0.86, 2.62]) m.rod(c.iron, [x, h, 0.24], [x, h, 0.34], 0.028)
  }
  for (let i = 0; i < 16; i++) {
    const h = -1.71 + i * 0.297
    if (i === 8) continue
    m.rod(c.nickel, [hatch.x - 0.165, h, 0.248], [hatch.x + 0.165, h, 0.248], 0.018)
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
  m.box(c.iron, [0, -0.095, 0], [0.32, 0.026, 0.027])
  const g = new T.Group(),
    mesh = m.batch()
  const offset = y < 1 ? -0.35 : 0.35
  mesh.position.x = offset
  g.position.set(hatch.x - offset, y, 0)
  g.add(mesh)
  return g
}
