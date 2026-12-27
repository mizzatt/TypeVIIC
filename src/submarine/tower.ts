import { bridgeInstruments } from './bridgeInstruments.ts'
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
  const { platform } = boat.bridge
  bridgeInstruments(m)
  m.post(p.trim, 3.24, platform, 0.71, 2.15, 0.064)
  m.add(p.rail, new T.TorusGeometry(0.41, 0.034, 8, 32), [3.24, platform + 2.55, 0.71])
}
