import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { platformGun } from './guns.ts'
import * as T from 'three'
import { boat, section } from '../config/dimensions.ts'
import { Parts, paint as p, type Point } from './parts.ts'
import { bridgeFloor, casingFlare, climbingRungs, platformRail } from './access.ts'
import { strip } from './loft.ts'

export function tower(m: Parts) {
  const { aft, front, top, platform, beam, basketX } = boat.bridge
  const deck = section(1)[3]
  // Aft intake casing, saddle below the platform and the fuller bridge face.
  const plan = [
    [aft, 0],
    [-2.25, 0.34],
    [-1.7, 0.48],
    [-0.7, 0.56],
    [0, boat.access.neckHalfWidth],
    [0.7, boat.access.neckHalfWidth],
    [boat.access.screenX, boat.access.screenZ],
    [1.25, beam * 0.46],
    [2.25, beam * 0.5],
    [3.32, 1],
    [3.95, 0.74],
    [4.4, 0.41],
    [front, 0],
  ]
  // Meet the underside of the floor without overlapping its vertical rim.
  const floorBase = platform - boat.access.hatch.plate
  // The aft intake extends a little beyond the circular platform.
  strip(
    m,
    plan
      .filter(([x]) => x <= basketX)
      .map(([x, w]) => [
        [x, floorBase, -w],
        [x, floorBase, w],
      ]),
    p.bridge,
  )
  const shoulder = plan.slice(plan.findIndex(([x]) => x === boat.access.screenX))
  const rail = (a: Point, b: Point, r = 0.028) => m.rod(p.rail, a, b, r)
  for (const s of [-1, 1]) {
    const body = plan.map(([x, w]): Point[] => [
      [x, floorBase, w * s],
      [x, platform - 0.15, w * s],
      [x, deck + 0.21, w * s * casingFlare(deck + 0.21, deck)],
      [x, deck - 0.05, w * s * casingFlare(deck - 0.05, deck)],
    ])
    strip(m, s > 0 ? body : body.reverse(), p.bridge)
    const wall = shoulder.map(([x, w]): Point[] => [
      [x, top, w * s * 1.025],
      [x, top - 0.18, w * s * 1.065],
      [x, top - 0.22, w * s],
      [x, platform, w * s],
    ])
    strip(m, s > 0 ? wall : wall.reverse(), p.bridge)
    for (let i = 1; i < shoulder.length; i++) {
      const [a, b] = shoulder[i - 1],
        [x, w] = shoulder[i]
      m.rod(p.plank, [a, top, b * s * 1.025], [x, top, w * s * 1.025], 0.049)
      rail([a, top - 0.2, b * s * 1.065], [x, top - 0.2, w * s * 1.065], 0.045)
    }
    climbingRungs(m, s)
    m.add(p.rail, new RoundedBoxGeometry(1.24, 0.42, 0.135, 2, 0.03), [
      2.24,
      platform - 0.34,
      s * 1.105,
    ])
    m.add(p.hole, new RoundedBoxGeometry(1.17, 0.357, 0.012, 2, 0.005), [
      2.24,
      platform - 0.34,
      s * 1.173,
    ])
    for (let i = 0; i < 11; i++)
      m.add(p.steel, new RoundedBoxGeometry(0.036, 0.37, 0.035, 1, 0.006), [
        1.7 + i * 0.108,
        platform - 0.34,
        s * 1.18,
      ])
    // Turn the horizontal grab back into the casing before the rung bank.
    rail([0.91, 2.32, s * 0.9], [0.91, 2.32, s * 1.11], 0.018)
    rail([0.91, 2.32, s * 1.11], [1.2, 2.32, s * 1.22], 0.018)
    rail([1.2, 2.32, s * 1.22], [3.22, 2.32, s * 1.22])
    for (const x of [1.2, 2.2, 3.22]) rail([x, 2.32, s * 0.98], [x, 2.32, s * 1.22])
    m.add(p.steel, new RoundedBoxGeometry(0.48, 0.42, 0.23, 3, 0.055), [1.22, 3.79, s * 1.045])
    m.add(p.trim, new RoundedBoxGeometry(0.344, 0.191, 0.037, 2, 0.018), [1.22, 3.83, s * 1.158])
    m.add(p.hole, new RoundedBoxGeometry(0.303, 0.144, 0.012, 1, 0.005), [1.22, 3.83, s * 1.177])
  }
  bridgeFloor(m, plan)
  // Streamlined housing leading down to the deck ahead of the fairwater.
  m.add(p.bridge, new T.CylinderGeometry(0.46, 1, 0.82, 32).scale(0.96, 1, 0.52), [
    4.59,
    deck + 0.39,
    0,
  ])
  m.post(p.rail, 4.92, deck + 0.8, 0, 0.09, 0.24)
  platformRail(m)
  platformGun(m)
}

export function scopes(m: Parts) {
  const { platform, top } = boat.bridge
  for (const { x, top: tip } of boat.scopes) {
    m.post(p.steel, x, platform, 0, top - platform + 0.26, 0.34, 0.24)
    m.post(p.rail, x, top + 0.26, 0, 0.86, 0.21, 0.135)
    m.post(p.silver, x, top + 1.12, 0, tip - top - 1.12, 0.094, 0.058)
    m.post(p.black, x, tip - 0.19, 0, 0.23, 0.081)
    m.box(p.rail, [x + 0.05, tip - 0.055, 0], [0.135, 0.136, 0.111])
    for (const y of [top + 0.16, top + 0.3, top + 1.11])
      m.ring(p.trim, [x, y, 0], y > top + 1 ? 0.14 : 0.24, 0.028)
  }
  m.post(p.trim, 3.24, platform, 0.71, 2.15, 0.064)
  m.add(p.rail, new T.TorusGeometry(0.41, 0.034, 8, 32), [3.24, platform + 2.55, 0.71])
  // The sight column is ahead of the hatch. Its aft grip faces the climber.
  const x = boat.access.sightX
  m.post(p.steel, x, platform, 0, 1.18, 0.13)
  m.box(p.trim, [x, platform + 1.26, 0], [0.27, 0.17, 0.42])
  m.post(p.rail, x - 0.23, platform + 0.45, 0, 0.53, 0.014)
  for (const h of [0.45, 0.98])
    m.rod(p.rail, [x - 0.23, platform + h, 0], [x - 0.12, platform + h, 0], 0.014)
}
