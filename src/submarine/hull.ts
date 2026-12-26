import * as T from 'three'
import { stations, section } from '../config/dimensions'
import { Parts, paint as p, type Point } from './parts'

// Each half-section runs from the sheer down over the saddle tank to the keel.
function profile([x, w, d, y, k]: number[], side: number): Point[] {
  const h = y - k
  const upper = Math.min(0.64, h * 0.14)
  return [
    [d, y],
    [d, y - upper],
    [d + 0.17 * (w - d), y - upper - 0.045 * h],
    [d + 0.68 * (w - d), y - 0.21 * h],
    [0.96 * w, y - 0.29 * h],
    [w, y - 0.38 * h],
    [0.98 * w, y - 0.48 * h],
    [0.88 * w, y - 0.57 * h],
    [0.74 * w, y - 0.65 * h],
    [0.68 * w, y - 0.78 * h],
    [0.56 * w, y - 0.89 * h],
    [0.36 * w, y - 0.96 * h],
    [0.18 * w, y - 0.99 * h],
    [0, k],
  ].map(([z, height]) => [x, height, z * side])
}
function strip(parts: Parts, rows: Point[][], color: number) {
  const geo = new T.BufferGeometry(),
    indices: number[] = []
  const n = rows[0].length
  rows.forEach((_, i) => {
    if (!i) return
    for (let j = 0; j < n - 1; j++) {
      const a = (i - 1) * n + j
      indices.push(a, a + 1, a + n, a + n, a + 1, a + n + 1)
    }
  })
  geo.setAttribute('position', new T.Float32BufferAttribute(rows.flat(2), 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(rows.length * n * 2), 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  parts.add(color, geo)
}
export function hull(parts: Parts) {
  strip(
    parts,
    stations.map(([x, , d, y]) => [
      [x, y, -d],
      [x, y, d],
    ]),
    p.deck,
  )
  for (const s of [-1, 1]) {
    const rows = stations.map((st) => profile(st, s))
    strip(parts, s === 1 ? rows : rows.reverse(), p.hull)
    for (let i = 1; i < stations.length; i++) {
      const [a, , b, c] = stations[i - 1],
        [x, , d, y] = stations[i]
      parts.rod(p.trim, [a, c, b * s], [x, y, d * s], 0.05)
      if (a >= -31 && x <= 31) parts.rod(p.trim, [a, c - 0.59, b * s], [x, y - 0.59, d * s], 0.034)
    }
    // Free-flooding casing slots, grouped in banks with gaps at fittings.
    for (let x = -31; x < 31; x += 0.49) {
      if (Math.abs(x) < 3.6 || Math.floor(x * 2) % 13 === 0) continue
      const [, , d, y] = section(x),
        slope = (section(x + 0.2)[2] - section(x - 0.2)[2]) / 0.4
      const size = Math.abs(x) > 19 ? 0.18 : 0.12
      parts.box(p.hole, [x, y - 0.31, s * (d + 0.009)], [0.354, size, 0.022], -s * Math.atan(slope))
    }
    for (let x = -13; x < 13; x += 0.45) {
      const [, w, d, y] = section(x)
      parts.box(p.trim, [x, y - 0.84, s * (d + 0.12 * (w - d))], [0.38, 0.05, 0.15])
    }
    for (let x = 26.2; x < 30.6; x += 0.45) {
      const [, , d, y] = section(x)
      parts.rod(p.hole, [x, y - 0.51, d * s], [x, y - 0.51, (d + 0.023) * s], 0.066)
    }
  }
}
