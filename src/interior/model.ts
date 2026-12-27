import * as T from 'three'
import { Compartment, c } from './Compartment.ts'
import { control } from './control.ts'
import { aftQuarters, bowRoom, forwardQuarters } from './quarters.ts'
import { diesels, motors } from './machinery.ts'
import { openings, pressureSection } from './layout.ts'
import { shell, bulkhead, towerShell, lid } from './structure.ts'
import { boat, passage } from '../config/dimensions.ts'

export function createInterior() {
  const group = new T.Group()
  const m = new Compartment()
  shell(m)
  towerShell(m)
  const doors = openings.map((d) => bulkhead(m, d))
  const lower = lid(passage.towerFloor + 0.037),
    upper = lid(boat.bridge.platform + 0.064)
  group.add(...doors, lower, upper)
  for (const build of [motors, diesels, aftQuarters, control, forwardQuarters, bowRoom]) build(m)

  const lamps: T.Vector3[] = []
  function lamp(x: number, y: number, z: number) {
    m.post(c.iron, x, y - 0.079, z, 0.11, 0.142, 0.083)
    m.post(c.lamp, x, y - 0.14, z, 0.073, 0.101, 0.126, 24)
    m.ring(c.brass, [x, y - 0.127, z], 0.111, 0.01)
    lamps.push(new T.Vector3(x, y - 0.24, z))
  }
  for (const x of [
    -21.35, -18.91, -16.47, -13.44, -11, -8.56, -6.55, -4.29, -2.46, 0.26, 2.06, 4.47, 6.43, 8.26,
    10.09, 11.92, 14.36, 16.8, 19.24, 20.46,
  ]) {
    const { centerY, radius } = pressureSection(x)!
    const z = x === 2.06 ? -0.63 : 0
    lamp(x, centerY + Math.sqrt((radius - 0.056) ** 2 - z * z), z)
  }
  lamp(2.14, 3.028, -0.474)
  const lights = Array.from({ length: 5 }, () => new T.PointLight(0xffe1b1, 2.46, 3.85, 1.65))
  group.add(m.batch(), new T.HemisphereLight(0xfff9ea, 0x7a7470, 0.86), ...lights)
  group.traverse((o) => o.layers.set(1))
  function illuminate(eye: T.Vector3) {
    lamps.sort((a, b) => a.distanceToSquared(eye) - b.distanceToSquared(eye))
    lights.forEach((light, i) => {
      light.position.copy(lamps[i])
      light.intensity = 2.46 * (1 - T.MathUtils.smoothstep(eye.distanceTo(lamps[i]), 3.2, 4.6))
    })
  }
  return { group, doors, upper, lower, blocks: m.blocks, illuminate }
}
