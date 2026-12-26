import { fairwater, floorPlan } from './fairwater.ts'
import { compassFairing, sideFittings, forwardInlet } from './towerFittings.ts'
import { platformGun } from './guns.ts'
import * as T from 'three'
import { boat } from '../config/dimensions.ts'
import { Parts, paint as p, type Point } from './parts.ts'
import { bridgeFloor, climbingRungs, platformRail } from './access.ts'

export function tower(m: Parts) {
  fairwater(m)
  bridgeFloor(m, floorPlan)
  compassFairing(m)
  forwardInlet(m)
  const rail = (a: Point, b: Point, r = 0.028) => m.rod(p.rail, a, b, r)
  for (const s of [-1, 1]) {
    climbingRungs(m, s)
    sideFittings(m, s)
    // Turn the horizontal grab back into the casing before the rung bank.
    rail([0.91, 2.32, s * 0.9], [0.91, 2.32, s * 1.11], 0.018)
    rail([0.91, 2.32, s * 1.11], [1.2, 2.32, s * 1.22], 0.018)
    rail([1.2, 2.32, s * 1.22], [3.22, 2.32, s * 1.22])
    for (const x of [1.2, 2.2, 3.22]) rail([x, 2.32, s * 0.98], [x, 2.32, s * 1.22])
  }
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
