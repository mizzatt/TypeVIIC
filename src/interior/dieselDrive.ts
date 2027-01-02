import * as T from 'three'
import { Parts } from '../submarine/parts.ts'
import { floor } from './layout.ts'
import { c } from './Compartment.ts'
import type { DiveController } from '../simulation/DiveController.ts'

export const heads = Array.from({ length: 6 }, (_, i) => -13.18 + i * 0.801 + (i >= 3 ? 0.047 : 0))
export const gauge = { x: -8.43, h: 1.53, z: 0.497, r: 0.114 }
const sides = [-1, 1]
const y = floor(-11)

// Keep the lifting gear out of the permanent cabin shadow bake. All 24
// levers share one casting, with a second draw for the sliding rods.
function instances(parts: Parts, count: number, roughness: number) {
  const mesh = parts.finish(
    (color) => new T.MeshStandardMaterial({ color, metalness: 0.46, roughness, fog: false }),
  ).children[0] as T.Mesh
  const set = new T.InstancedMesh(mesh.geometry, mesh.material, count)
  set.instanceMatrix.setUsage(T.DynamicDrawUsage)
  set.frustumCulled = false
  return set
}
export function dieselDrive() {
  const arm = new Parts()
  arm.rod(c.casting, [0, 0, -0.153], [0, 0, 0.17], 0.028, 0.021, 10)
  arm.rod(c.casting, [-0.046, 0, 0], [0.046, 0, 0], 0.046, 0.046, 20)
  for (const z of [-0.153, 0.17]) arm.post(c.casting, 0, -0.035, z, 0.067, 0.027, 0.023, 10)
  const rod = new Parts()
  rod.post(c.nickel, 0, -0.618, 0, 0.602, 0.016)
  rod.post(c.nickel, 0, -0.178, 0, 0.046, 0.026, 0.026, 6)
  const spring = new Parts()
  spring.post(c.iron, 0, 0, 0, 0.062, 0.02)
  for (let j = 0; j < 4; j++) spring.ring(c.iron, [0, 0.005 + j * 0.013, 0], 0.041, 0.005)
  spring.post(c.iron, 0, 0.05, 0, 0.012, 0.053)
  const springs = instances(spring, 24, 0.36)
  const hand = new Parts()
  hand.rod(c.black, [0, -0.019, 0], [0, 0.076, 0], 0.004, 0.0015)
  const arms = instances(arm, 24, 0.49),
    rods = instances(rod, 24, 0.28),
    hands = instances(hand, 2, 0.65)
  const group = new T.Group()
  group.add(arms, rods, springs, hands)
  const mat = new T.Matrix4()
  let phase = 0,
    power = 1
  function pose() {
    let n = 0
    for (const s of sides) {
      const bank = s < 0 ? 0 : 1
      // Relative phasing is illustrative, not a documented firing order.
      for (const [i, x] of heads.entries())
        for (const k of sides) {
          const angle = phase + bank * 0.41 + (i * Math.PI) / 3 + k * 0.84
          const lift = Math.max(0, 2 * Math.cos(angle) - 1)
          const px = x + k * 0.147
          const h = y + 1.822
          arms.setMatrixAt(n, mat.makeRotationX(s * lift * 0.162).setPosition(px, h, s * 0.673))
          springs.setMatrixAt(
            n,
            mat
              .makeScale(1, 1 - (0.17 * Math.sin(lift * 0.162)) / 0.062, 1)
              .setPosition(px, y + 1.725, s * 0.843),
          )
          rods.setMatrixAt(
            n++,
            mat.makeTranslation(px, h + 0.153 * Math.sin(lift * 0.162), s * 0.52),
          )
        }
      const reading = -2.18 + power * (3.64 + 0.039 * Math.sin(phase * 3 + bank))
      hands.setMatrixAt(
        bank,
        mat
          .makeRotationZ(-s * reading)
          .setPosition(gauge.x, y + gauge.h, s * (gauge.z - gauge.r * 0.45)),
      )
    }
    for (const set of [arms, rods, springs, hands]) set.instanceMatrix.needsUpdate = true
  }
  pose()
  function update(sim: DiveController, dt: number) {
    const on = sim.state === 'Surface'
    if (!on && power === 0) return
    // Shut down on the dive command. Keep the stopped crank angle underwater.
    power = on ? Math.min(1, power + dt * 1.6) : 0
    phase = (phase + (dt * power * 485 * Math.PI) / 60) % (2 * Math.PI)
    pose()
  }
  return { group, update }
}
