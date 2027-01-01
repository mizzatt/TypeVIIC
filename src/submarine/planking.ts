import * as T from 'three'
import { section, deckStations, towerCut } from '../config/dimensions.ts'
import { Parts, paint as p, type Point } from './parts.ts'
import { strip } from './loft.ts'

export const timber = {
  aft: -26.94,
  fore: 26.08,
  shoulder: -24.94,
  tongue: 0.4375,
  plank: 0.075,
  slot: 0.025,
  tie: 0.075,
  thickness: 0.033,
}

// Sweep thin, open-backed boards. Crop every lane at both the sheer
// stations and the intersections of its edges with the tapered margin.
export function planking(m: Parts) {
  const { aft, fore, plank, slot, tie, thickness } = timber
  const pitch = plank + slot
  const vertices: number[] = [],
    indices: number[] = []
  function quad(a: Point, b: Point, c: Point, d: Point) {
    const n = vertices.length / 3
    vertices.push(...a, ...b, ...c, ...d)
    indices.push(n, n + 1, n + 2, n + 2, n + 1, n + 3)
  }
  // The aftermost striped run in the horizontal plan is narrower.
  const { shoulder, tongue } = timber
  const bed = [
    section(aft),
    ...deckStations.filter(([x]) => x > aft && x < shoulder),
    section(shoulder),
    ...deckStations.filter(([x]) => x > shoulder && x < fore),
    section(fore),
  ]
  for (const sign of [-1, 1])
    strip(
      m,
      bed
        .filter(([x]) => x <= shoulder)
        .map(([x, , w, y]) => [
          [x, y, sign * tongue],
          [x, y, sign * (w - 0.043)],
        ]),
      p.tread,
    )
  function board(lo: number, hi: number, z: number, width: number, spacer: boolean) {
    if (Math.abs(z) - width / 2 < towerCut.half && hi > towerCut.aft && lo < towerCut.fore) {
      if (lo < towerCut.aft) board(lo, towerCut.aft, z, width, spacer)
      if (hi > towerCut.fore) board(towerCut.fore, hi, z, width, spacer)
      return
    }
    if (Math.abs(z) > tongue) lo = Math.max(lo, shoulder)
    const l = z - width / 2,
      r = z + width / 2
    for (let i = 1; i < bed.length; i++) {
      const [a, , wa, ya] = bed[i - 1],
        [b, , wb, yb] = bed[i]
      if (lo >= hi || a >= hi || b <= lo || Math.max(wa, wb) - 0.043 < Math.abs(z) - width / 2)
        continue
      const cuts = [Math.max(a, lo), Math.min(b, hi)]
      if (wa !== wb)
        for (const edge of [l, r]) {
          const x = a + ((Math.abs(edge) + 0.043 - wa) * (b - a)) / (wb - wa)
          if (x > cuts[0] && x < cuts[1]) cuts.push(x)
        }
      cuts.sort((a, b) => a - b)
      const bounds = (x: number) => {
        const k = (x - a) / (b - a),
          w = wa + (wb - wa) * k - 0.043
        return [x, ya + (yb - ya) * k, Math.max(l, -w), Math.min(r, w)]
      }
      for (let j = 1; j < cuts.length; j++) {
        const [x, y, u, v] = bounds(cuts[j - 1]),
          [X, Y, U, V] = bounds(cuts[j])
        if (v - u + V - U < 1e-6) continue
        const A: Point = [x, y, u],
          B: Point = [x, y, v],
          C: Point = [X, Y, U],
          D: Point = [X, Y, V]
        quad(A, B, C, D)
        const low = ([x, y, z]: Point): Point => [x, y - thickness, z]
        if (spacer) {
          quad(A, low(A), B, low(B))
          quad(C, D, low(C), low(D))
        } else {
          quad(A, C, low(A), low(C))
          quad(B, low(B), D, low(D))
        }
      }
    }
  }
  for (let i = -19; i <= 19; i++) board(aft, fore, i * pitch, plank, false)
  // More frequent cross ties over the two striped end runs on the plan.
  for (const [a, b, n] of [
    [aft, -23.3, 10],
    [-23.3, -14.3, 15],
    [-14.3, 5.5, 33],
    [5.5, 10.5, 10],
    [10.5, 24, 23],
    [24, fore, 6],
  ]) {
    for (let j = 0; j < n; j++) {
      const x = a + (j * (b - a)) / n
      for (let i = -19; i < 19; i++) board(x, x + tie, (i + 0.5) * pitch, slot, true)
    }
  }
  // Return the steel edge down into the slots at each joint.
  for (const x of [aft, shoulder, fore]) {
    const [, , w, y] = section(x)
    for (const s of [-1, 1]) {
      const u = s * (x === shoulder ? tongue : 0),
        v = s * (x === aft ? tongue : w - 0.043)
      m.box(p.trim, [x, y - 0.023, (u + v) / 2], [0.024, 0.05, Math.abs(v - u)])
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array((vertices.length / 3) * 2), 2))
  g.setIndex(indices)
  g.computeVertexNormals()
  m.add(p.deck, g)
  for (const s of [-1, 1])
    strip(
      m,
      bed.map(([x, , d, y]) => [
        [x, y - 0.045, s * (d - 0.043)],
        [x, y + 0.003, s * (d - 0.043)],
        [x, y + 0.003, s * d],
      ]),
      p.rail,
    )
  for (const end of [
    [...deckStations.filter(([x]) => x < aft), section(aft)],
    [section(fore), ...deckStations.filter(([x]) => x > fore)],
  ]) {
    strip(
      m,
      end.map(([x, , w, y]) => [
        [x, y, -w],
        [x, y, w],
      ]),
      p.tread,
    )
    for (const [x, , w, y] of end.slice(1, -1))
      if (w > 0.3 && Math.abs(x) % 2 === 0) m.rod(p.trim, [x, y, -w], [x, y, w], 0.004)
  }
}
