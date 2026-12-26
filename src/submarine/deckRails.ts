import * as T from 'three'
import { boat, section } from '../config/dimensions.ts'
import { Parts, paint as p, type Point } from './parts.ts'

const {
  aftFoot,
  aftPeak,
  aftBrace,
  foreBrace,
  forePeak,
  posts,
  portEnd,
  starboardEnd,
  barHeight: bar,
  wireHeight: high,
} = boat.deckRail

// The short after tripod and the tall end of the gun rail carry two lines.
// No intermediate stanchion across the climbing approaches.
export function deckRails(m: Parts) {
  for (const s of [-1, 1]) {
    const point = (x: number, h: number): Point => {
      const [, , w, y] = section(x)
      return [x, y + h, s * (w - 0.059)]
    }
    const tube = (a: number, h: number, b: number, k: number, r = 0.019) => {
      m.rod(p.rail, point(a, h), point(b, k), r)
    }
    const socket = (x: number) => {
      tube(x, -0.012, x, 0.019, 0.049)
      m.rod(p.trim, point(x, 0.019), point(x, 0.076), 0.033, 0.024)
    }
    for (const [foot, peak, brace] of [
      [aftFoot, aftPeak, aftBrace],
      [foreBrace, forePeak, posts[0]],
    ]) {
      socket(peak)
      socket(foot)
      tube(peak, 0, peak, high, 0.023)
      tube(foot, 0, peak, high)
      tube(peak, high, brace, peak === aftPeak ? 0 : bar)
    }
    socket(aftBrace)
    const aftTie = aftPeak + (aftBrace - aftPeak) / 2
    const foreTie = forePeak + (foreBrace - forePeak) / 2
    for (const [a, b, h] of [
      [aftPeak, forePeak, high],
      [aftTie, foreTie, high / 2],
    ]) {
      const start = new T.Vector3(...point(a, h)),
        end = new T.Vector3(...point(b, h))
      const wire = (t: number): Point => {
        const v = start.clone().lerp(end, t)
        v.y -= 0.13 * t * (1 - t)
        return v.toArray()
      }
      for (let j = 0; j < 12; j++) m.rod(p.trim, wire(j / 12), wire((j + 1) / 12), 0.006)
      for (const u of [0, 1]) m.rod(p.rail, wire(u), wire(u === 0 ? 0.017 : 0.983), 0.014)
    }
    // The removable bay stays in place. Port has a shorter, stepped return.
    const stations = [forePeak, ...(s > 0 ? posts : posts.slice(0, -1))]
    for (let i = 1; i < stations.length; i++) {
      const x = stations[i]
      socket(x)
      tube(x, 0, x, bar)
      for (const h of [bar, bar / 2]) tube(stations[i - 1], h, x, h, i === 3 ? 0.014 : 0.019)
    }
    const last = stations[stations.length - 1]
    if (s > 0) {
      const arc = new T.QuadraticBezierCurve3(
        new T.Vector3(...point(last, bar)),
        new T.Vector3(...point(starboardEnd - 0.31, bar)),
        new T.Vector3(...point(starboardEnd, 0.012)),
      )
      m.add(p.rail, new T.TubeGeometry(arc, 16, 0.019, 8))
      const join = arc.getPoint(Math.sqrt(bar / 2 / (bar - 0.012)))
      m.rod(p.rail, point(last, bar / 2), join.toArray(), 0.017)
      socket(starboardEnd)
    } else {
      const knee = portEnd - 0.26
      tube(last, bar, knee, 0.33)
      tube(last, bar / 2, knee, 0.23)
      tube(knee, 0.23, knee, 0.33)
      tube(knee, 0.33, portEnd, 0)
      socket(portEnd)
    }
  }
}
