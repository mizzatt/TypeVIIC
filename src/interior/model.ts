import { cabinOcclusion } from './shading.ts'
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
      if (index < 4) services(fittings, index)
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
  // Stagger task lights above the working sides, keep the aft/forward
  // beams and both hatch axes free. Positions are estimated from P10–32.
  for (const [x, z] of [
    [-21.13, -0.16],
    [-18.18, 0.15],
    [-16.13, -0.21],
    [-13.54, 0.227],
    [-11.15, -0.24],
    [-8.43, 0.05],
    [-6.52, 0],
    [-4.64, 0],
    [-2.643, 0],
    [-0.44, 0.215],
    [0.48, -0.32],
    [3.087, 0.245],
    [4.56, 0.266],
    [6.52, 0],
    [8.11, 0],
    [9.96, 0],
    [11.81, 0],
    [14.67, -0.157],
    [16.594, 0.184],
    [18.793, -0.153],
    [20.39, 0.069],
  ]) {
    const { centerY, radius } = pressureSection(x)!
    const top = centerY + Math.sqrt((radius - 0.022) ** 2 - z * z)
    const neck = x > 13 ? 0.123 : x < -7.75 ? 0.14 : 0.111
    m.post(c.iron, x, top - neck, z, neck, 0.049)
    lamp(x, top - neck, z)
  }
  for (const side of [-1, 1]) {
    const x = 20.64,
      z = side * 0.832,
      section = pressureSection(x)!
    const top = section.centerY + Math.sqrt((section.radius - 0.021) ** 2 - z * z)
    m.post(c.casing, x, -0.658, z, top + 0.658, 0.028)
    lamp(x, -0.647, z)
  }
  lamp(2.06, 2.995, -0.465)
  function hood(x: number, y: number, z: number, length: number) {
    const shade = new T.CylinderGeometry(0.054, 0.054, length, 24, 1, true, -0.27, Math.PI + 0.54)
    m.add(c.casting, shade.rotateZ(Math.PI / 2), [x, y, z])
    for (const t of [-1, 1]) {
      m.axial(c.iron, [x + t * (length / 2 - 0.005), y, z], 0.055, 0.012)
      m.axial(c.brass, [x + t * (length / 2 + 0.002), y, z], 0.016, 0.005)
    }
    glass[4].axial(c.lamp, [x, y - 0.017, z], 0.032, length - 0.018)
  }
  // Hooded local lights on the chart rail and the two receiving benches.
  for (const [x, y, z] of [
    [2.52, -0.402, -1.578],
    [6.51, -0.42, 0.749],
    [7.928, -0.42, 0.749],
  ]) {
    const s = Math.sign(z)
    if (s > 0) m.post(c.iron, x, y, z + 0.221, 0.105, 0.018)
    m.rod(c.iron, [x, y, z], [x, y, z + s * (s < 0 ? 0.142 : 0.221)], 0.018)
    if (s > 0) hood(x, y, z, 0.279)
    else {
      m.axial(c.casing, [x, y, z], 0.062, 0.279)
      glass[roomAt(x)].axial(c.lamp, [x, y - 0.038, z], 0.035, 0.241)
    }
    lamps.push(new T.Vector3(x, y - 0.116, z - s * 0.053))
  }
  for (const [x, z] of [
    [7.963, -0.685],
    [9.598, -0.816],
    [11.56, -0.874],
    [12.801, 0.03],
  ]) {
    const y = z > 0 ? -0.125 : -0.425
    m.post(c.iron, x, y, z, z > 0 ? 0.265 : 0.188, 0.016)
    hood(x, y, z, 0.231)
    lamps.push(new T.Vector3(x, y - 0.135, z))
  }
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
  const lights = Array.from({ length: 5 }, () => new T.PointLight(0xffe1b1, 2.46, 3.35, 2.04))
  const shellBatch = m.batch()
  group.userData.mask = cabinOcclusion([shellBatch, ...rooms])
  group.add(shellBatch, new T.HemisphereLight(0xdce6ed, 0x958576, 0.403), ...lights)
  group.traverse((o) => o.layers.set(1))
  function illuminate(eye: T.Vector3) {
    const here = roomAt(eye.x)
    let aft = here,
      forward = here
    while (aft > 0 && doors[aft - 1].rotation.y !== 0) aft--
    while (forward < doors.length && doors[forward].rotation.y !== 0) forward++
    rooms.forEach((room, i) => (room.visible = i >= aft && i <= forward))
    bulbs.sort((a, b) => a.position.distanceToSquared(eye) - b.position.distanceToSquared(eye))
    // Ease distant forward lamps out before the nearest-five budget swaps them.
    const cutoff = eye.distanceTo(bulbs[lights.length].position)
    lights.forEach((light, i) => {
      const { position, area } = bulbs[i]
      light.position.copy(position)
      const task = position.y < -0.474
      light.distance = area === 4 ? (task ? 1.68 : 2.75) : area === 5 ? 2.45 : task ? 1.32 : 3.35
      light.color.setHex(
        [0xffe7ca, 0xffeacd, 0xffd69e, 0xffe3bd, 0xffd7aa, 0xffe0b7, 0xffdeb7][area],
      )
      light.intensity =
        (dimmed.has(area)
          ? task
            ? 0.038
            : 0.33
          : task
            ? area === 5
              ? 0.98
              : area === 4
                ? 0.571
                : 0.38
            : [
                2.85,
                3.55,
                1.83,
                2.54,
                1.68,
                position.x > 20 ? 2.96 : position.x > 17 ? 1.86 : 2.34,
                1.21,
              ][area]) *
        (1 - T.MathUtils.smoothstep(eye.distanceTo(position), 2.65, 3.52)) *
        (area === 4 || area === 5
          ? T.MathUtils.smoothstep(cutoff - eye.distanceTo(position), 0, 0.23)
          : 1)
    })
  }
  return { group, doors, upper, lower, blocks: m.blocks, illuminate, toggleLight }
}
