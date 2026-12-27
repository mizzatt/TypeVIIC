import * as T from 'three'
import { strip } from './loft.ts'
import { casingDepth, casingStart, casingEnd, profile } from './hull.ts'
import { boat, section, deckStations } from '../config/dimensions.ts'
import { Parts, paint as p, type Point } from './parts.ts'

type Aperture = { x: number; down: number; w: number; h: number; group: string }
export function apertures(side: number) {
  const openings: Aperture[] = []
  const add = (group: string, x: number, down: number, w: number, h: number) =>
    openings.push({ group, x, down, w, h })
  const port = side < 0
  // Martindale III, pp. 164–167. Count from forward. The lower
  // row starts below the fourth opening. The isolated X is over #12.
  const count = port ? 21 : 25
  for (let i = 0; i < count; i++) {
    const x = 22.44 - i * 0.5
    add('upper', x, 0.336, 0.354, 0.107)
    if (i >= 3 && i < 3 + (port ? 16 : 14)) add('lower', x, 0.552, 0.35, 0.105)
  }
  // The four rising slots are additional to the horizontal top row.
  for (let i = 1; i <= 4; i++) add('rising', 22.44 + i * 0.464, 0.336 - i * 0.057, 0.337, 0.107)
  add('X', 16.94, 0.126, 0.276, 0.084)
  // Early style 2. Keep the row under the oval outlet continuous.
  for (let i = 0; i < 25; i++) add('aft', -26.92 + i * 0.5, 0.354, i ? 0.346 : 0.137, 0.112)
  add('outlet', -20.32, 0.152, 0.69, 0.177)
  add('aft-high', -19.45, 0.171, 0.297, 0.095)
  for (let i = 0; i < 3; i++) add('tail', -16.4 + i * 0.52, 0.565, 0.407, 0.078)
  // Early paired pattern. Side-specific comparative counts are provisional.
  for (const x of [-12.4, -10.8, -8.9, -6.75, -5.05, -3.5]) {
    for (const dx of [-0.15, 0.15]) add('paired', x + dx, 0.198, 0.18, 0.064)
  }
  if (port) for (const x of [-13.85, -13.55, -2.65]) add('paired', x, 0.198, 0.18, 0.064)
  for (const x of [-11.6, -9.83, -7.86, -5.91])
    for (const dx of [-0.15, 0.15]) add('paired-low', x + dx, 0.354, 0.18, 0.064)
  // Volume I pp. 64–65. Two broad supports per side among 600 mm ribs.
  const end = 22.44 - (count - 0.5) * 0.5
  const supports = [-14.61]
  for (let x = -14.01; x < end - 0.15; x += 0.6) supports.push(x)
  supports.push(end)
  const radius = (x: number) =>
    Math.min(Math.abs(x + 6.21), Math.abs(x - 5.19)) < 0.01 ? 0.058 : 0.015
  for (let i = 1; i < supports.length; i++) {
    const a = supports[i - 1] + radius(supports[i - 1]),
      b = supports[i] - radius(supports[i])
    add('channel', (a + b) / 2, 0.601, b - a, 0.161)
  }
  const vents = [-0.69, -0.575, -0.418, -0.308, -0.151, -0.041, 0.116, 0.226, 0.412, 0.682]
  for (const dx of vents) {
    const d = 0.056 - 0.026 * dx
    add('curve', boat.deckGunX + dx, 0.191 - 0.089 * dx * dx, d, d)
  }
  for (let i = 0; i < (port ? 3 : 2); i++) add('stem', 32.45 - i * 0.233, 0.199, 0.146, 0.083)
  for (let i = 0; i < 3; i++) add('counter', -31.76 + i * 0.42, 0.262, 0.213, 0.115)
  if (!port) add('hawse', boat.anchorX, 0.39, 0.857, 0.55)
  return openings
}

function edge(x: number, down: number, s: number, inset = 0): Point {
  const [, , d, y] = section(x)
  return [x, y - down, s * (d - inset)]
}

// Cut the actual side sheet. Split its triangulation at station planes
// so that even long, thin triangles follow every change of sheer and beam.
function sheet(m: Parts, s: number, from: number, to: number, holes: Aperture[]) {
  const shape = new T.Shape([
    new T.Vector2(from, 0),
    new T.Vector2(to, 0),
    new T.Vector2(to, casingDepth),
    new T.Vector2(from, casingDepth),
  ])
  for (const { x, down, w, h, group } of holes) {
    const path = new T.Path()
    const r = group === 'channel' ? 0.005 : h / 2
    const steps = group === 'channel' ? 1 : group === 'hawse' ? 10 : 4
    const points: T.Vector2[] = []
    for (let j = 0; j < 4; j++) {
      const a = (j * Math.PI) / 2
      for (let i = 0; i <= steps; i++) {
        const theta = a + (i * Math.PI) / (2 * steps)
        const u = (j === 0 || j === 3 ? 1 : -1) * (w / 2 - r) + r * Math.cos(theta)
        const v = (j < 2 ? 1 : -1) * (h / 2 - r) + r * Math.sin(theta)
        const q = new T.Vector2(x + u, down + v)
        if (!points.length || q.distanceTo(points.at(-1)!) > 1e-7) points.push(q)
      }
    }
    if (points[0].distanceTo(points.at(-1)!) < 1e-7) points.pop()
    path.setFromPoints(points)
    shape.holes.push(path)
    const loop = [...points, points[0]]
    strip(
      m,
      loop.map(({ x: u, y: v }) => [edge(u, v, s, -0.001), edge(u, v, s, 0.068)]),
      p.trim,
    )
    if (group === 'hawse') anchor(m, loop)
    // Preserve a discrete dark face for each small curved vent.
    if (group === 'curve')
      strip(
        m,
        loop.map(({ x: u, y: v }) => [edge(u, v, s, 0.032), edge(x, down, s, 0.032)]),
        p.hole,
      )
  }
  const geo = new T.ShapeGeometry(shape)
  const pos = geo.attributes.position,
    ids = geo.index!.array
  const vertices: number[] = []
  const cuts = deckStations.map((row) => row[0]).filter((x) => x > from && x < to)
  for (let i = 0; i < ids.length; i += 3) {
    let poly = [0, 1, 2].map((j) => new T.Vector2(pos.getX(ids[i + j]), pos.getY(ids[i + j])))
    const emit = (pts: T.Vector2[]) => {
      for (let j = 2; j < pts.length; j++)
        for (const v of [pts[0], pts[j - 1], pts[j]]) vertices.push(...edge(v.x, v.y, s))
    }
    const min = Math.min(...poly.map((v) => v.x))
    const max = Math.max(...poly.map((v) => v.x))
    for (const x of cuts) {
      if (x <= min || x >= max) continue
      const left: T.Vector2[] = [],
        right: T.Vector2[] = []
      poly.forEach((a, j) => {
        const b = poly[(j + 1) % poly.length]
        if (a.x <= x) left.push(a)
        if (a.x >= x) right.push(a)
        if ((a.x - x) * (b.x - x) < 0) {
          const pt = a.clone().lerp(b, (x - a.x) / (b.x - a.x))
          left.push(pt)
          right.push(pt)
        }
      })
      emit(left)
      poly = right
    }
    emit(poly)
  }
  geo.dispose()
  const skin = new T.BufferGeometry()
  skin.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  skin.setAttribute(
    'uv',
    new T.Float32BufferAttribute(new Float32Array((vertices.length / 3) * 2), 2),
  )
  // The triangulated cells don't share vertices. Use the same tangent
  // on both sides of every forward station, including the webs.
  skin.computeVertexNormals()
  const normals = skin.attributes.normal
  for (let i = 0; i < normals.count; i++) {
    const x = vertices[3 * i]
    if (x < 19) continue
    const slope = (section(x + 0.2)[2] - section(x - 0.2)[2]) / 0.4
    const scale = 1 / Math.hypot(1, slope)
    normals.setXYZ(i, s * slope * scale, 0, -scale)
  }
  m.add(p.casing, skin)
}

function anchor(m: Parts, rim: T.Vector2[]) {
  const x = boat.anchorX
  // Shallow bent steel cheek, a hawse lip and the visible stockless head.
  const project = (u: number, d: number, h: number): Point => {
    const st = section(x + u),
      y = st[3] - d
    const row = profile(st, 1)
    const k = row.findIndex((a) => a[1] < y)
    const z =
      k <= 0
        ? st[2]
        : T.MathUtils.lerp(
            row[k - 1][2],
            row[k][2],
            (y - row[k - 1][1]) / (row[k][1] - row[k - 1][1]),
          )
    return [x + u, y, z + h]
  }
  // Form the pocket directly from the cut edge. Close the cheek
  // around the shank instead of putting an unrelated oval over the cut.
  const cheek = rim.flatMap((a, i) => {
    const b = rim[i + 1]
    if (!b || Math.abs(b.x - a.x) < 0.1) return [a]
    return Array.from({ length: 8 }, (_, j) => a.clone().lerp(b, j / 8))
  })
  strip(
    m,
    cheek.map(({ x: a, y: b }) => {
      const u = a - x,
        v = b - 0.39
      const angle = Math.atan2(v, u)
      const mouth = (radius: number, inset: number) =>
        project(radius * Math.cos(angle), 0.37 + radius * Math.sin(angle), inset)
      return [
        project(u, b, -0.014),
        project(u, b, 0.002),
        project(0.92 * u, 0.39 + 0.92 * v, -0.006),
        project(0.63 * u, 0.39 + 0.71 * v, -0.041),
        mouth(0.126, -0.043),
        mouth(0.106, -0.028),
        mouth(0.088, -0.029),
        mouth(0.083, -0.068),
      ]
    }),
    p.casing,
  )
  // A close-housed stockless anchor. Blend the inclined shank into
  // the crown over the break between the casing and lower shell.
  const base = project(-0.045, 0.89, 0.074)
  m.rod(p.black, project(0, 0.37, -0.06), base, 0.046, 0.065, 18)
  m.rod(p.trim, project(-0.31, 0.89, 0.071), project(0.22, 0.89, 0.071), 0.075, 0.075, 24)
  for (const sign of [-1, 1]) {
    const q = (u: number, d: number, h: number) => project(-0.045 + sign * u, d, h)
    strip(
      m,
      [
        [0.13, 0.91, 0.07, 0.015],
        [0.225, 0.894, 0.077, 0.078],
        [0.284, 0.836, 0.076, 0.096],
        [0.298, 0.772, 0.067, 0.11],
        [0.295, 0.685, 0.049, 0.079],
        [0.254, 0.554, 0.016, 0.024],
        [0.25, 0.535, 0.009, 0],
      ].map(([u, d, h, w]) => [
        q(u - w, d, h),
        q(u - 0.45 * w, d, h + w * 0.39),
        q(u, d, h + w * 0.52),
        q(u + 0.66 * w, d, h + w * 0.27),
        q(u + w, d, h),
        q(u, d, h - w * 0.48),
        q(u - w, d, h),
      ]),
      p.trim,
    )
  }
}

export function casing(m: Parts) {
  for (const s of [-1, 1]) {
    const holes = apertures(s)
    const breaks = [casingStart, -27.4, -21.18, -17.18, -14.703, 12.19, 16.69, 25, 31, casingEnd]
    // The port channel finishes at +12.19, exactly in the web before vent 21.
    for (let i = 1; i < breaks.length; i++) {
      const a = breaks[i - 1],
        b = breaks[i]
      sheet(
        m,
        s,
        a,
        b,
        holes.filter((v) => v.x > a && v.x < b),
      )
    }
  }
}
