// Static exterior studies. Dimensions other than the project mounting datums
// are visual estimates. See HISTORICAL_REFERENCES.md for the inspection record.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { boat, section } from '../config/dimensions.ts'
import { Parts, paint as p, type Point } from './parts.ts'

function turned(profile: number[][], sides = 32) {
  return new T.LatheGeometry(
    profile.map(([height, r]) => new T.Vector2(r, height)),
    sides,
  )
}
function cheek(m: Parts, points: number[][], at: Point, depth: number, r: number) {
  const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)))
  const plate = new T.ExtrudeGeometry(shape, {
    depth,
    bevelSize: r,
    bevelThickness: r,
    bevelSegments: 3,
  })
  m.add(p.rail, plate.translate(0, 0, -depth / 2), at)
}
function curved(m: Parts, points: Point[], radius: number) {
  const path = new T.CatmullRomCurve3(points.map((a) => new T.Vector3(...a)))
  m.add(p.rail, new T.TubeGeometry(path, 14, radius, 8))
}
function footing(m: Parts, x: number, y: number, r: number, count: number) {
  m.post(p.trim, x, y - 0.018, 0, 0.043, r, r, 48)
  m.post(p.steel, x, y + 0.025, 0, 0.034, r * 0.97, r * 0.94, 48)
  for (let i = 0; i < count; i++) {
    const a = ((i + 0.5) * 2 * Math.PI) / count
    m.post(
      p.machined,
      x + r * 0.86 * Math.cos(a),
      y + 0.058,
      r * 0.86 * Math.sin(a),
      r * 0.052,
      r * 0.049,
      r * 0.045,
      6,
    )
  }
}
function wheel(m: Parts, x: number, y: number, z: number, s: number) {
  m.rod(p.rail, [x, y, 0.29 * s], [x, y, z + 0.035 * s], 0.085, 0.045, 16)
  m.add(p.trim, new T.TorusGeometry(0.185, 0.016, 8, 40), [x, y, z])
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 0.4
    const end: Point = [x + 0.18 * Math.cos(a), y + 0.18 * Math.sin(a), z]
    m.rod(p.rail, [x, y, z - 0.024 * s], end, 0.015, 0.009)
    if (i === 3) m.rod(p.black, end, [end[0], end[1], z + 0.096 * s], 0.016, 0.021, 12)
  }
  m.rod(p.machined, [x, y, z + 0.034 * s], [x, y, z + 0.052 * s], 0.031, 0.027, 6)
}

export function deckGun(m: Parts) {
  const x = boat.deckGunX,
    y = section(x)[3],
    h = y + boat.deckGunHeight
  footing(m, x, y, 0.61, 16)
  m.add(
    p.steel,
    turned(
      [
        [0.05, 0.48],
        [0.095, 0.46],
        [0.155, 0.39],
        [0.24, 0.35],
        [0.44, 0.306],
        [0.59, 0.303],
        [0.62, 0.345],
        [0.67, 0.345],
        [0.69, 0.31],
        [0.69, 0],
      ],
      48,
    ),
    [x, y, 0],
  )
  m.ring(p.trim, [x, y + 0.64, 0], 0.344, 0.014)
  m.post(p.trim, x, y + 0.69, 0, 0.057, 0.314, 0.314, 40)
  m.post(p.steel, x, y + 0.747, 0, 0.1, 0.39, 0.374, 40)
  // Cast pedestal ribs and screened face.
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) * Math.PI) / 4
    m.rod(
      p.steel,
      [x + 0.45 * Math.cos(a), y + 0.074, 0.45 * Math.sin(a)],
      [x + 0.302 * Math.cos(a), y + 0.475, 0.302 * Math.sin(a)],
      0.035,
      0.019,
    )
  }
  m.add(p.trim, new RoundedBoxGeometry(0.05, 0.182, 0.238, 2, 0.018), [x + 0.326, y + 0.37, 0])
  for (let i = -3; i <= 3; i++) m.post(p.steel, x + 0.351, y + 0.29, i * 0.031, 0.16, 0.008)
  // Stepped jacket, retaining bands and a recessed dark end face.
  const rise = 0.046
  const along = (dx: number): Point => [x + dx * Math.cos(rise), h + dx * Math.sin(rise), 0]
  function barrel(color: number, profile: number[][]) {
    m.add(color, turned(profile).rotateZ(rise - Math.PI / 2), [x, h, 0])
  }
  barrel(p.steel, [
    [-0.49, 0.189],
    [0.32, 0.189],
    [0.36, 0.172],
    [0.82, 0.153],
    [0.84, 0.144],
    [1.26, 0.137],
    [1.33, 0.115],
    [1.33, 0],
  ])
  barrel(p.rail, [
    [1.3, 0.112],
    [1.43, 0.108],
    [2.29, 0.086],
    [2.32, 0.079],
    [3.87, 0.068],
    [3.94, 0.072],
    [3.96, 0.081],
    [4.045, 0.081],
    [4.055, 0.075],
    [4.055, 0.046],
    [4.02, 0.044],
  ])
  for (const [u, r] of [
    [0.36, 0.176],
    [0.83, 0.154],
    [1.26, 0.139],
    [2.29, 0.087],
    [3.96, 0.082],
  ]) {
    barrel(p.machined, [
      [u - 0.012, r - 0.006],
      [u, r + 0.005],
      [u + 0.027, r + 0.005],
      [u + 0.033, r - 0.008],
    ])
  }
  m.rod(p.hole, along(4.005), along(4.024), 0.047, 0.047, 24)
  m.rod(p.trim, [x - 0.42, h - 0.206, 0], [x + 0.98, h - 0.14, 0], 0.119, 0.086, 24)
  m.add(p.rail, new RoundedBoxGeometry(0.62, 0.43, 0.395, 3, 0.055), [x - 0.465, h - 0.02, 0])
  m.add(p.trim, new RoundedBoxGeometry(0.104, 0.326, 0.287, 2, 0.035), [x - 0.787, h - 0.022, 0])
  m.rod(p.black, [x - 0.84, h, 0], [x - 0.86, h, 0], 0.11, 0.107, 24)
  for (const s of [-1, 1]) {
    const z = s * 0.265
    cheek(
      m,
      [
        [-0.31, -0.475],
        [0.26, -0.475],
        [0.37, -0.31],
        [0.25, -0.08],
        [0.12, 0.115],
        [-0.11, 0.135],
        [-0.24, 0.044],
        [-0.39, -0.22],
      ],
      [x, h, z],
      0.094,
      0.018,
    )
    m.rod(p.steel, [x, h - 0.036, 0], [x, h - 0.036, 0.39 * s], 0.152, 0.147, 28)
    m.rod(p.trim, [x, h - 0.036, 0.39 * s], [x, h - 0.036, 0.413 * s], 0.11, 0.108, 24)
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3
      m.rod(
        p.machined,
        [x + 0.125 * Math.cos(a), h - 0.036 + 0.125 * Math.sin(a), 0.38 * s],
        [x + 0.125 * Math.cos(a), h - 0.036 + 0.125 * Math.sin(a), 0.403 * s],
        0.015,
        0.015,
        6,
      )
    }
    m.add(p.steel, new RoundedBoxGeometry(0.53, 0.243, 0.16, 2, 0.035), [
      x - 0.13,
      h - 0.288,
      s * 0.36,
    ])
    wheel(m, x - 0.254, h - 0.28, 0.605 * s, s)
    wheel(m, x + 0.1, h - 0.283, 0.805 * s, s)
    curved(
      m,
      [
        [x - 0.47, h - 0.12, 0],
        [x - 0.49, h - 0.09, s * 0.44],
        [x - 0.57, h - 0.08, s * 0.84],
        [x - 0.72, h + 0.068, s * 0.89],
      ],
      0.026,
    )
    m.add(p.black, new RoundedBoxGeometry(0.265, 0.12, 0.086, 3, 0.04).rotateZ(0.18), [
      x - 0.725,
      h + 0.085,
      s * 0.89,
    ])
    m.rod(p.rail, [x, h, 0.34 * s], [x, h + 0.172, 0.48 * s], 0.041)
    m.rod(p.trim, [x - 0.3, h + 0.172, 0.48 * s], [x + 0.34, h + 0.172, 0.48 * s], 0.044, 0.055, 16)
    m.rod(
      p.black,
      [x - 0.363, h + 0.172, 0.48 * s],
      [x - 0.28, h + 0.172, 0.48 * s],
      0.061,
      0.045,
      16,
    )
    m.rod(
      p.steel,
      [x + 0.22, h + 0.172, 0.48 * s],
      [x + 0.375, h + 0.172, 0.48 * s],
      0.062,
      0.071,
      16,
    )
  }
}

export function platformGun(m: Parts) {
  const { basketX: x, platform: y } = boat.bridge
  const h = y + boat.platformGunHeight
  footing(m, x, y, 0.308, 8)
  m.add(
    p.rail,
    turned([
      [0.05, 0.22],
      [0.096, 0.218],
      [0.16, 0.17],
      [0.49, 0.127],
      [0.67, 0.117],
      [0.68, 0.14],
      [0.76, 0.14],
      [0.77, 0.09],
      [0.77, 0],
    ]),
    [x, y, 0],
  )
  m.post(p.machined, x, y + 0.76, 0, 0.38, 0.089, 0.089, 28)
  m.ring(p.trim, [x, y + 0.714, 0], 0.14, 0.011)
  m.post(p.steel, x, y + 1.11, 0, 0.115, 0.125, 0.157, 28)
  m.post(p.trim, x, y + 1.22, 0, 0.035, 0.165, 0.165, 28)
  m.add(p.trim, new RoundedBoxGeometry(0.79, 0.152, 0.14, 2, 0.018), [x + 0.022, h, 0])
  m.add(p.rail, new RoundedBoxGeometry(0.54, 0.069, 0.146, 2, 0.015), [x - 0.066, h + 0.081, 0])
  m.add(
    p.black,
    turned([
      [0.32, 0.061],
      [0.43, 0.061],
      [0.46, 0.046],
      [0.72, 0.04],
      [0.735, 0.033],
      [1.54, 0.024],
      [1.562, 0.03],
      [1.59, 0.03],
      [1.71, 0.061],
      [1.726, 0.061],
      [1.726, 0.047],
      [1.66, 0.019],
      [1.66, 0],
    ]).rotateZ(Math.PI / 2),
    [x, h, 0],
  )
  for (const u of [0.51, 0.56, 0.61, 0.66])
    m.rod(p.rail, [x - u, h, 0], [x - u - 0.018, h, 0], 0.047, 0.047, 20)
  for (const s of [-1, 1]) {
    const z = s * 0.109
    cheek(
      m,
      [
        [-0.16, -0.24],
        [0.12, -0.24],
        [0.151, -0.174],
        [0.1, 0.006],
        [0.044, 0.063],
        [-0.074, 0.058],
        [-0.18, -0.155],
      ],
      [x, h, z],
      0.037,
      0.008,
    )
    m.rod(p.steel, [x, h - 0.015, 0], [x, h - 0.015, s * 0.161], 0.066, 0.064, 20)
    m.rod(p.trim, [x, h - 0.015, s * 0.16], [x, h - 0.015, s * 0.185], 0.038, 0.033, 8)
    const grip = 0.126 * s
    curved(
      m,
      [
        [x + 0.23, h - 0.04, 0],
        [x + 0.31, h - 0.096, grip],
        [x + 0.39, h - 0.171, grip],
      ],
      0.015,
    )
    m.rod(p.black, [x + 0.387, h - 0.17, grip], [x + 0.426, h - 0.046, grip], 0.021)
  }
  // Offset open rings and paired shoulder rests, left when looking aft.
  for (const [dx, r] of [
    [-0.32, 0.085],
    [0.23, 0.046],
  ]) {
    m.rod(
      p.rail,
      [x + dx, h + 0.077, 0],
      [x + dx - (dx < 0 ? 0.013 : 0), h + 0.207 - r, 0.135],
      0.012,
    )
    const ring = new T.TorusGeometry(r, 0.006, 6, 28).rotateY(Math.PI / 2)
    if (dx < 0) ring.rotateZ(-0.15)
    m.add(p.trim, ring, [x + dx, h + 0.207, 0.135])
  }
  for (const z of [0.02, 0.151]) {
    curved(
      m,
      [
        [x + 0.31, h, z * 0.35],
        [x + 0.52, h - 0.023, z],
        [x + 0.675, h + 0.022, z],
      ],
      0.016,
    )
    m.add(p.black, new RoundedBoxGeometry(0.053, 0.162, 0.054, 3, 0.025).rotateZ(-0.18), [
      x + 0.68,
      h + 0.025,
      z,
    ])
  }
}
