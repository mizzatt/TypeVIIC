import * as T from 'three'
import { boat, instruments, type Scope } from '../config/dimensions.ts'
import { Parts, paint as p, type Point } from './parts.ts'
import { strip } from './loft.ts'

const { platform } = boat.bridge
const tau = Math.PI * 2

function turn(m: Parts, x: number, color: number, profile: number[][]) {
  m.add(
    color,
    new T.LatheGeometry(
      profile.map(([y, r]) => new T.Vector2(r, y)),
      64,
    ),
    [x, 0, 0],
  )
}

function bolts(m: Parts, x: number, y: number, r: number, n: number, size = 0.012) {
  for (let i = 0; i < n; i++) {
    const a = (tau * (i + 0.5)) / n
    m.post(p.machined, x + r * Math.cos(a), y - 0.002, r * Math.sin(a), size, size, size, 6)
  }
}

// Wrap one panel per drain round the taper. Return the edge into the
// shadowed liner, keeping the central passage open all the way down.
function drains(
  m: Parts,
  x: number,
  y: number,
  r: number,
  end: number,
  h: number,
  hole: number,
  n: number,
) {
  for (let i = 0; i < n; i++) {
    const edge: Point[] = [],
      lip: Point[] = [],
      inside: Point[] = []
    for (let j = 0; j <= 32; j++) {
      const a = (tau * j) / 32,
        u = Math.cos(a),
        v = Math.sin(a)
      const square = 1 / Math.max(Math.abs(u), Math.abs(v))
      function point(angle: number, dy: number, recess = 0): Point {
        const radius = T.MathUtils.lerp(r, end, 0.5 + dy / h) - recess
        const az = (tau * (i + 0.5)) / n + angle
        return [x + radius * Math.cos(az), y + h / 2 + dy, radius * Math.sin(az)]
      }
      edge.push(point((Math.PI / n) * u * square, (h / 2) * v * square))
      lip.push(point(((hole * 2) / (r + end)) * u, hole * v))
      inside.push(point(((hole * 2) / (r + end)) * u, hole * v, 0.024))
    }
    strip(m, [edge, lip], p.steel)
    strip(m, [lip, inside], p.trim)
  }
  turn(m, x, p.hole, [
    [y, r - 0.023],
    [y + h, end - 0.023],
  ])
}

function guide(m: Parts, { x, bearing: y }: Scope, foot: number) {
  turn(m, x, p.trim, [
    [platform, 0.103],
    [platform, foot],
    [platform + 0.031, foot],
    [platform + 0.039, foot - 0.012],
    [platform + 0.039, 0.103],
  ])
  bolts(m, x, platform + 0.039, foot - 0.032, 12, 0.014)
  turn(m, x, p.hole, [
    [platform - 0.03, 0.103],
    [y - 0.009, 0.103],
    [y - 0.009, 0.146],
  ])
  turn(m, x, p.machined, [
    [y - 0.05, 0.14],
    [y - 0.04, 0.151],
    [y - 0.009, 0.151],
    [y, 0.144],
    [y, 0.105],
    [y - 0.009, 0.103],
  ])
  bolts(m, x, y, 0.129, 10, 0.009)
}

function forwardCover(m: Parts) {
  const s = instruments.search,
    { x, bearing: y } = s
  guide(m, s, 0.27)
  drains(m, x, platform + 0.038, 0.213, 0.213, 0.19, 0.045, 8)
  // Inspection 4/5. Dark, vertically divided facing below a steel band.
  turn(m, x, p.trim, [
    [platform + 0.228, 0.213],
    [y - 0.086, 0.213],
  ])
  for (let i = 0; i < 24; i++) {
    const a = (i * tau) / 24
    m.box(p.rail, [x + 0.212 * Math.cos(a), 3.892, 0.212 * Math.sin(a)], [0.009, 1.168, 0.052], -a)
  }
  turn(m, x, p.steel, [
    [y - 0.115, 0.217],
    [y - 0.11, 0.223],
    [y - 0.052, 0.223],
    [y - 0.041, 0.21],
    [y - 0.036, 0.147],
  ])
  for (const h of [3.43, 4.37]) {
    m.box(p.rail, [4.285, h, 0], [0.47, 0.047, 0.096])
    m.box(p.steel, [4.489, h, 0], [0.043, 0.116, 0.17])
  }
}

function attackStand(m: Parts) {
  const s = instruments.attack,
    { x, bearing: y } = s
  guide(m, s, 0.36)
  drains(m, x, platform + 0.038, 0.302, 0.276, 0.294, 0.075, 6)
  turn(m, x, p.steel, [
    [3.412, 0.276],
    [4.185, 0.218],
  ])
  drains(m, x, 4.185, 0.218, 0.202, 0.18, 0.033, 8)
  turn(m, x, p.steel, [
    [4.365, 0.202],
    [4.388, 0.2],
    [4.453, 0.158],
    [4.474, 0.155],
    [y - 0.041, 0.155],
    [y - 0.04, 0.14],
  ])
  m.ring(p.rail, [x, 4.372, 0], 0.202, 0.006)
  for (const sign of [-1, 1]) {
    const z = sign * 0.174
    m.rod(p.rail, [x, 4.54, sign * 0.14], [x, 4.56, z], 0.015)
    m.rod(p.rail, [x, 4.56, z], [x, 4.694, z], 0.012)
    const guard = new T.CatmullRomCurve3(
      [
        [0, 4.694, z],
        [-0.035, 4.736, z],
        [-0.135, 4.73, z * 0.75],
        [-0.167, 4.69, z * 0.31],
        [-0.167, 4.69, 0],
      ].map(([dx, h, w]) => new T.Vector3(x + dx, h, w)),
    )
    m.add(p.rail, new T.TubeGeometry(guard, 16, 0.012, 8, false))
    m.rod(p.rail, [x - 0.19, 3.9, sign * 0.13], [x - 0.27, 3.9, sign * 0.16], 0.012)
    m.rod(p.rail, [x - 0.27, 3.9, sign * 0.16], [x - 0.27, 3.9, 0], 0.012)
  }
  // Forward-facing repeater on the stand in ONI photograph 6.
  m.rod(p.trim, [x + 0.156, 4.32, 0], [x + 0.31, 4.54, 0], 0.047)
  m.post(p.rail, x + 0.31, 4.48, 0, 0.107, 0.048, 0.144, 32)
  m.post(p.machined, x + 0.31, 4.587, 0, 0.044, 0.144, 0.144, 40)
  m.post(p.black, x + 0.31, 4.631, 0, 0.004, 0.121, 0.121, 40)
  m.ring(p.silver, [x + 0.31, 4.635, 0], 0.084, 0.004)
}

// Inspection 5 shows the binoculars off. Retain the pedestal, side grip,
// bearing rings and fluted seat. No removable optic or working controls.
function binocularPedestal(m: Parts) {
  const x = boat.access.sightX
  turn(m, x, p.rail, [
    [platform, 0.197],
    [3.11, 0.197],
    [3.12, 0.163],
    [3.17, 0.124],
    [3.27, 0.108],
    [4.112, 0.108],
    [4.14, 0.126],
    [4.184, 0.126],
    [4.19, 0.101],
    [4.231, 0.101],
  ])
  bolts(m, x, 3.11, 0.173, 10)
  turn(m, x, p.steel, [
    [4.21, 0.106],
    [4.244, 0.154],
    [4.27, 0.16],
    [4.385, 0.16],
    [4.41, 0.146],
  ])
  m.post(p.bronze, x, 4.39, 0, 0.027, 0.158, 0.158, 48)
  m.post(p.black, x, 4.417, 0, 0.041, 0.153, 0.153, 48)
  m.post(p.machined, x, 4.458, 0, 0.017, 0.164, 0.164, 48)
  m.post(p.trim, x, 4.475, 0, 0.088, 0.129, 0.089, 40)
  for (let i = 0; i < 14; i++) {
    const a = (tau * i) / 14
    m.rod(
      p.rail,
      [x + 0.142 * Math.cos(a), 4.47, 0.142 * Math.sin(a)],
      [x + 0.093 * Math.cos(a), 4.559, 0.093 * Math.sin(a)],
      0.012,
    )
  }
  m.post(p.machined, x, 4.555, 0, 0.021, 0.102, 0.102, 40)
  m.post(p.hole, x, 4.576, 0, 0.002, 0.071, 0.071, 40)
  m.post(p.rail, x - 0.22, 3.53, 0, 0.53, 0.014)
  for (const h of [3.53, 4.06]) m.rod(p.rail, [x - 0.22, h, 0], [x - 0.096, h, 0], 0.014)
}

export function bridgeInstruments(m: Parts) {
  forwardCover(m)
  attackStand(m)
  binocularPedestal(m)
}
