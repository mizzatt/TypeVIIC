import { boat, stations, pressureAft, pressureForward } from '../config/dimensions.ts'
import { Parts, paint as p, type Point } from './parts.ts'
import { strip } from './loft.ts'

// A straight tangent from the casing into the rounded pressure body.
// Elliptical outer ends flatten into the counter stern and raked stem.
export function profile([x, , d, y, k, r, cy]: number[], side: number): Point[] {
  const start = y - Math.min(0.39, (y - k) * 0.31)
  const ry = x < pressureAft || x > pressureForward ? cy - k : Math.min(r, cy - k)
  const height = start - cy
  const angle = Math.atan2(d, height) + Math.acos(Math.min(1, r / Math.hypot(d, height)))
  const row: Point[] = [
    [x, y, d * side],
    [x, start, d * side],
  ]
  for (let i = 0; i <= 22; i++) {
    const t = angle + ((Math.PI - angle) * i) / 22
    const vertical = Math.cos(t)
    const v = vertical < 0 ? ry : Math.min(r, height)
    row.push([x, cy + v * vertical, side * r * Math.sin(t)])
  }
  return row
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
  for (const side of [-1, 1]) {
    const rows = stations.map((st) => profile(st, side))
    strip(parts, side === 1 ? rows : rows.reverse(), p.hull)
    // Keep the edge trim inside the design endpoints.
    for (let i = 2; i < stations.length - 1; i++) {
      const [a, , b, c] = stations[i - 1],
        [x, , d, y] = stations[i]
      parts.rod(p.trim, [a, c, b * side], [x, y, d * side], 0.036)
    }
  }
  // Leave the planning envelope clear while bedding the keel into the skin.
  const keel = stations
    .filter(([x]) => x >= -17 && x <= 20)
    .map(([x, , , , k, r, cy]): Point[] => {
      const w = boat.keelHalfWidth * Math.min(1, Math.max(0, (cy - r - k) * 3))
      return [
        [x, cy - r + 0.043, -w],
        [x, k, -w * 0.72],
        [x, k, w * 0.72],
        [x, cy - r + 0.043, w],
      ]
    })
  strip(parts, keel, p.trim)
}
