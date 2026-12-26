import { stations } from '../config/dimensions.ts'
import { Parts, paint as p, type Point } from './parts.ts'
import { strip } from './loft.ts'

// Paired external lobes. The inboard part disappears into the circular body.
// The upper shoulder rolls over above the waterline and narrows at both ends.
export function saddles(parts: Parts) {
  const spans = stations.filter(([x]) => x >= -17 && x <= 17)
  for (const s of [-1, 1]) {
    const rows = spans.map(([x, w, , , , r, cy]): Point[] => {
      const scale = Math.sqrt(Math.max(0, (w - r) / 0.7))
      const rz = 0.98 * scale
      const center = cy + 0.19 + scale * 0.99
      return Array.from({ length: 41 }, (_, i) => {
        const a = (i / 40) * 2 * Math.PI
        return [x, center + scale * 1.26 * Math.cos(a), s * (w - rz + rz * Math.sin(a))]
      })
    })
    strip(parts, s === 1 ? rows : rows.reverse(), p.hull)
  }
}
