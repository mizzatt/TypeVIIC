import {
  boat,
  stations,
  section,
  towerCut,
  passage,
  deckStations,
  pressureAft,
  pressureForward,
} from '../config/dimensions.ts'
import { Parts, paint as p, type Point } from './parts.ts'
import { strip } from './loft.ts'

export const casingDepth = 0.7
export const casingStart = -32
export const casingEnd = 32.8
const depth = ([, , , y, k]: number[]) => Math.min(casingDepth, (y - k) * 0.49)

// Join the lower edge of the flood band tangentially to the pressure
// body. The rising forefoot and counter have independent vertical radii.
export function profile(st: number[], side: number): Point[] {
  const [x, , d, y, k, r, cy] = st
  const start = y - depth(st)
  const outside = x < pressureAft || x > pressureForward
  const ry = outside || x <= -20 || x >= 19 ? cy - k : Math.min(r, cy - k)
  const height = Math.max(0.001, start - cy)
  const angle = Math.atan2(d, height) + Math.acos(Math.min(1, r / Math.hypot(d, height)))
  const row: Point[] = [[x, start, d * side]]
  for (let i = 0; i <= 40; i++) {
    const t = angle + ((Math.PI - angle) * i) / 40
    const v = Math.cos(t)
    // Only flatten the counter and stem beyond the pressure envelope.
    row.push([
      x,
      cy + (v < 0 ? ry : outside ? Math.min(r, height) : r) * v,
      i === 40 ? 0 : side * r * Math.sin(t),
    ])
  }
  return row
}

export function hull(parts: Parts) {
  // A dark void below the separate slotted walking surface. Close the
  // narrow tips directly where there is insufficient space for framing.
  const inset = (x: number) => (x >= casingStart && x <= casingEnd ? 0.069 : 0.01)
  const { aft, fore, half } = towerCut
  const edge = (st: number[], side: number): Point => {
    const [x, , d, y] = st
    return [x, y - Math.min(0.116, depth(st) * 0.5), side * Math.max(0, d - inset(x))]
  }
  for (const run of [
    [...stations.filter(([x]) => x < aft), section(aft)],
    [section(fore), ...stations.filter(([x]) => x > fore)],
  ])
    strip(
      parts,
      run.map((st) => [edge(st, -1), edge(st, 1)]),
      p.hole,
    )
  const between = [section(aft), ...stations.filter(([x]) => x > aft && x < fore), section(fore)]
  // Drop the dark backing beneath the tower sole instead of cutting
  // a hole through the exterior envelope or crossing the ladder.
  const bottom = passage.towerFloor - 0.06
  strip(
    parts,
    between.map((st) => {
      const [x, y] = edge(st, 1)
      return [
        edge(st, -1),
        [x, y, -half],
        [x, bottom, -half],
        [x, bottom, half],
        [x, y, half],
        edge(st, 1),
      ]
    }),
    p.hole,
  )
  for (const x of [aft, fore]) {
    const [, y] = edge(section(x), 1)
    strip(
      parts,
      [
        [
          [x, y, -half],
          [x, y, half],
        ],
        [
          [x, bottom, -half],
          [x, bottom, half],
        ],
      ],
      p.hole,
    )
  }
  for (const s of [-1, 1]) {
    const ordered = s === 1 ? stations : [...stations].reverse()
    strip(
      parts,
      ordered.map((st) => profile(st, s)),
      p.hull,
    )
    strip(
      parts,
      ordered.map((st) => {
        const [x, , d, y] = st
        const b = Math.max(0, d - inset(x))
        return [
          [x, y - 0.008, s * b],
          [x, y - depth(st), s * b],
          [x, y - depth(st), s * d],
        ]
      }),
      p.hole,
    )
    for (const end of [
      ordered.filter(([x]) => x <= casingStart),
      ordered.filter(([x]) => x >= casingEnd),
    ])
      strip(
        parts,
        end.map((st) => [
          [st[0], st[3], s * st[2]],
          [st[0], st[3] - depth(st), s * st[2]],
        ]),
        p.hull,
      )
    for (let i = 2; i < deckStations.length - 1; i++) {
      const [a, , b, c] = deckStations[i - 1],
        [x, , d, y] = deckStations[i]
      parts.rod(
        p.trim,
        [a, c, b * s],
        [x, y, d * s],
        Math.min(0.021, b * 0.55),
        Math.min(0.021, d * 0.55),
      )
    }
  }
  // Admiralty, Hull §4. A broad box at the middle, narrower returns
  // under the tapered frames. The top penetrates the curved skin.
  const keel = stations
    .filter(([x]) => x >= -20 && x <= 19)
    .map(([x, , , , k, r, cy]): Point[] => {
      const w = boat.keelHalfWidth * Math.max(0, Math.min(1, (cy - r - k) * 2.05))
      const h = cy - r + 0.1
      return [
        [x, h, -w],
        [x, k + 0.035, -w],
        [x, k, -w * 0.92],
        [x, k, w * 0.92],
        [x, k + 0.035, w],
        [x, h, w],
      ]
    })
  strip(parts, keel, p.trim)
}
