import { services, lampGuard, doorTrim } from './services.ts'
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
  doorTrim(m)
  towerShell(m)
  const doors = openings.map((d) => bulkhead(m, d))
  const lower = lid(passage.towerFloor + 0.037),
    upper = lid(boat.bridge.platform + 0.064)
  group.add(...doors, lower, upper)
  // Same order as the pressure divisions. Keep the shell and moving leaves
  // resident while closed bulkheads occlude complete furniture batches.
  const rooms = [motors, diesels, aftQuarters, control, forwardQuarters, bowRoom].map(
    (build, index) => {
      const fittings = new Compartment()
      services(fittings, index)
      build(fittings)
      m.blocks.push(...fittings.blocks)
      const room = fittings.batch()
      group.add(room)
      return room
    },
  )
  function roomAt(x: number) {
    const index = openings.findIndex((d) => x < d.x)
    return index < 0 ? rooms.length - 1 : index
  }
  const zone = (p: T.Vector3) => (p.y > 0.55 ? rooms.length : roomAt(p.x))
  const glass = Array.from({ length: rooms.length + 1 }, () => new Compartment())

  const lamps: T.Vector3[] = []
  function lamp(x: number, y: number, z: number) {
    m.post(c.iron, x, y - 0.079, z, 0.11, 0.142, 0.083)
    const bulb = glass[zone(new T.Vector3(x, y, z))]
    bulb.post(c.lamp, x, y - 0.14, z, 0.073, 0.101, 0.126, 24)
    m.ring(c.brass, [x, y - 0.127, z], 0.111, 0.01)
    lampGuard(m, bulb, x, y, z)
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
  const lenses = glass.map((parts) => {
    const batch = parts.batch()
    group.add(batch)
    return (batch.children[0] as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>).material
  })
  const areas = lamps.map(zone)
  const bulbs = lamps.map((p, i) => ({ position: p, area: areas[i] }))
  const dimmed = new Set<number>()
  function toggleLight(eye: T.Vector3) {
    const id = zone(eye)
    if (dimmed.has(id)) dimmed.delete(id)
    else dimmed.add(id)
    lenses[id].emissiveIntensity = dimmed.has(id) ? 0.045 : 1
  }
  const lights = Array.from({ length: 5 }, () => new T.PointLight(0xffe1b1, 2.46, 3.85, 1.65))
  group.add(m.batch(), new T.HemisphereLight(0xfff9ea, 0x7a7470, 0.86), ...lights)
  group.traverse((o) => o.layers.set(1))
  function illuminate(eye: T.Vector3) {
    const here = roomAt(eye.x)
    let aft = here,
      forward = here
    while (aft > 0 && doors[aft - 1].rotation.y !== 0) aft--
    while (forward < doors.length && doors[forward].rotation.y !== 0) forward++
    rooms.forEach((room, i) => (room.visible = i >= aft && i <= forward))
    bulbs.sort((a, b) => a.position.distanceToSquared(eye) - b.position.distanceToSquared(eye))
    lights.forEach((light, i) => {
      const { position, area } = bulbs[i]
      light.position.copy(position)
      light.color.setHex(
        [0xffedd5, 0xffe9cf, 0xffcd91, 0xffecca, 0xffd49e, 0xffe0b0, 0xffe3b7][area],
      )
      light.intensity =
        (dimmed.has(area) ? 0.21 : [3.2, 3.55, 2.25, 3.18, 2.68, 2.92, 1.64][area]) *
        (1 - T.MathUtils.smoothstep(eye.distanceTo(position), 3.2, 4.6))
    })
  }
  return { group, doors, upper, lower, blocks: m.blocks, illuminate, toggleLight }
}
