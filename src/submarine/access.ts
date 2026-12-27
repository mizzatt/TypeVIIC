import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import * as T from 'three'
import { boat, section } from '../config/dimensions.ts'
import { Parts, paint as p, type Point } from './parts.ts'

const { platform, basketX, top } = boat.bridge
const access = boat.access
const { screenX, screenZ, basketRadius, railEndAngle, railHeight, hatch } = access

// Sample the casing at each rung elevation, including the flared foot. The
// profile is shared with tower.ts so the two ends always enter the plating.
export function casingFlare(y: number, deck: number) {
  if (y >= platform - 0.15) return 1
  if (y < deck + 0.21) return T.MathUtils.lerp(1.17, 1.06, (y - deck + 0.05) / 0.26)
  return T.MathUtils.lerp(1.06, 1, (y - deck - 0.21) / (platform - 0.15 - deck - 0.21))
}

export function climbingRungs(m: Parts, s: number) {
  const { rungCount, rungWidth, rungX, rungRadius, neckHalfWidth, standOff } = access
  const deck = section(rungX)[3]
  for (let i = 1; i <= rungCount; i++) {
    const y = T.MathUtils.lerp(deck, platform, i / (rungCount + 1))
    const z = neckHalfWidth * casingFlare(y, deck)
    const outside = s * (z + standOff)
    const ends = [rungX - rungWidth / 2, rungX + rungWidth / 2]
    m.rod(p.trim, [ends[0], y, outside], [ends[1], y, outside], rungRadius)
    for (const x of ends) {
      m.rod(p.trim, [x, y + 0.035, s * (z - 0.015)], [x, y, outside], rungRadius)
      m.rod(p.steel, [x, y + 0.035, s * (z - 0.01)], [x, y + 0.035, s * (z + 0.018)], 0.041)
    }
  }
}

// Access is over the side beneath the top rail. The middle bar follows the
// basket only. There is no gate or cut-out through the platform.
export function platformRail(m: Parts) {
  const count = 12
  function point(i: number, h: number): Point {
    const a = railEndAngle + (i * (2 * Math.PI - 2 * railEndAngle)) / count
    const r = basketRadius - 0.02 + h * 0.285
    return [basketX + r * Math.cos(a), platform + h, r * Math.sin(a)]
  }
  for (let i = 0; i <= count; i++) {
    m.rod(p.rail, point(i, 0), point(i, railHeight), i === 0 || i === count ? 0.023 : 0.016)
    if (i)
      for (const h of [railHeight / 2, railHeight])
        m.rod(p.rail, point(i - 1, h), point(i, h), h === railHeight ? 0.025 : 0.014)
  }
  // Three independent boards per side, carried on the middle rail.
  for (const i of [0, 1, 2, count - 3, count - 2, count - 1]) {
    const a = new T.Vector3(...point(i, railHeight / 2))
    const b = new T.Vector3(...point(i + 1, railHeight / 2))
    const mid = a.clone().lerp(b, 0.5)
    const inward = new T.Vector3(basketX, mid.y, 0).sub(mid).normalize()
    const board = new RoundedBoxGeometry(a.distanceTo(b) - 0.074, 0.041, 0.234, 2, 0.012)
    board.rotateY(Math.atan2(a.z - b.z, b.x - a.x))
    mid.addScaledVector(inward, 0.084)
    mid.y += 0.031
    m.add(p.plank, board, mid.toArray())
  }
  for (const s of [-1, 1]) {
    const end = point(s === 1 ? 0 : count, railHeight)
    const bend: Point = [screenX - 0.13, top - 0.24, s * screenZ]
    m.rod(p.rail, end, bend, 0.025)
    m.rod(p.rail, bend, [screenX, top, s * screenZ], 0.025)
    // Paired L-shaped grabs at the aft edge of the bridge screen.
    for (const [base, elbow] of [
      [platform, platform + 0.53],
      [top - 0.24, top - 0.69],
    ]) {
      const x = screenX - 0.13
      m.post(p.rail, x, Math.min(elbow, base), s * screenZ, Math.abs(base - elbow), 0.014)
      m.rod(p.rail, [x, elbow, s * screenZ], [screenX + 0.035, elbow, s * screenZ], 0.014)
    }
    // Lower grip foot returns to the deck edge.
    m.rod(
      p.rail,
      [screenX - 0.13, platform, s * screenZ],
      [screenX - 0.13, platform, s * 0.83],
      0.014,
    )
  }
}

// The hatch is the only crew opening. The two guide bores are
// concealed inside their stands and separate from the removable hatch lid.
export function bridgeFloor(m: Parts, plan: number[][]) {
  const edge = plan.filter(([x]) => x >= 0)
  const { x, z, radius, plate } = hatch
  const outline = new T.Shape()
  const join = Math.acos(-basketX / basketRadius)
  outline.absarc(basketX, 0, basketRadius, join, 2 * Math.PI - join, false)
  for (const [u, w] of edge.slice(1)) outline.lineTo(u, -w)
  for (const [u, w] of edge.slice(0, -1).reverse()) outline.lineTo(u, w)
  outline.closePath()
  const opening = new T.Path()
  opening.absarc(x, -z, radius, 0, Math.PI * 2, true)
  outline.holes.push(opening)
  for (const scope of boat.scopes) {
    const bore = new T.Path()
    bore.absarc(scope.x, 0, 0.104, 0, Math.PI * 2, true)
    outline.holes.push(bore)
  }
  const floor = new T.ExtrudeGeometry(outline, {
    depth: plate,
    bevelEnabled: false,
    curveSegments: 32,
  })
  floor.rotateX(-Math.PI / 2)
  // Timber is only the upward walking face. Keep the plate edge and
  // underside metal, including the exposed portion around the basket.
  const timber: number[] = [],
    steel: number[] = []
  for (let i = 0; i < floor.attributes.position.count; i += 3) {
    const indices = floor.attributes.normal.getY(i) > 0.99 ? timber : steel
    indices.push(i, i + 1, i + 2)
  }
  m.add(p.deck, floor.clone().setIndex(timber), [0, platform - plate, 0])
  m.add(p.steel, floor.setIndex(steel), [0, platform - plate, 0])
  m.post(p.steel, basketX, platform - 0.19, 0, 0.19 - plate, basketRadius - 0.18, basketRadius, 48)
  m.add(p.steel, new T.CylinderGeometry(radius, radius, hatch.lip + plate, 64, 1, true), [
    x,
    platform + (hatch.lip - plate) / 2,
    z,
  ])
  m.ring(p.trim, [x, platform + hatch.lip, z], radius + 0.018, 0.022)
}

export function hatchCover(m: Parts) {
  const { x, z, radius, lip } = hatch
  const y = platform + lip
  m.post(p.steel, x, y, z, 0.065, radius + 0.04, radius + 0.018, 48)
  m.rod(p.rail, [x - radius - 0.04, y, z - 0.13], [x - radius - 0.04, y, z + 0.13], 0.046)
  m.post(p.trim, x, y + 0.065, z, 0.072, 0.042)
  m.ring(p.rail, [x, y + 0.135, z], 0.18, 0.014)
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3
    m.rod(
      p.rail,
      [x, y + 0.135, z],
      [x + 0.18 * Math.cos(a), y + 0.135, z + 0.18 * Math.sin(a)],
      0.011,
    )
  }
}
