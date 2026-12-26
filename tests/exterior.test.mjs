import assert from 'node:assert/strict'
import test from 'node:test'
import { clear } from './clearance.mjs'
import { Box3, Quaternion, Vector3 } from 'three'
import { boat } from '../src/config/dimensions.ts'
import { DiveController, modes } from '../src/simulation/DiveController.ts'
import { createSubmarine } from '../src/submarine/model.ts'
import { shaft } from '../src/submarine/propellers.ts'
import { platformGun, deckGun } from '../src/submarine/guns.ts'
import { aerials } from '../src/submarine/rigging.ts'
import { platformRail } from '../src/submarine/access.ts'
import { Parts, paint } from '../src/submarine/parts.ts'

const model = createSubmarine()
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} vs ${b}`)
function geometry(build) {
  const parts = new Parts()
  build(parts)
  return parts.finish()
}
function bounds(object) {
  return new Box3().setFromObject(object, true)
}

test('rear gun clears the basket and both aerial runs, including porcelain', () => {
  const gun = geometry(platformGun),
    rail = geometry(platformRail),
    rig = geometry(aerials)
  const aft = bounds(rail).min.x
  const top = boat.bridge.platform + boat.access.railHeight
  assert.ok(bounds(gun).min.x < aft && bounds(gun).max.z < 0.34 && bounds(gun).min.z > -0.34)
  clear(gun, 'barrel above rail', [aft - 0.5, 3, -1.6], [aft + 0.45, top + 0.19, 1.6])
  // Include the swept arc of the top rail, leaving the intentional shared
  // attachment at the screen outside the envelope.
  clear(rig, 'aerial clearance', [aft - 0.02, 3, -1.65], [0, top + 0.055, 1.65])
  clear(rig, 'aerial clearance', [-3, 3, -0.45], [0, 5, 0.45])
  const eggs = rig.children.find((m) => m.material.color.getHex() === paint.porcelain)
  assert.ok(eggs)
  // Inspect the porcelain batch by position. The six strings
  // project to distinct intervals in X on each side.
  const strings = new Map()
  const pos = eggs.geometry.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const side = x > 0 ? 0 : Math.sign(pos.getZ(i))
    const key = side + '-' + (Math.abs(x) > 20 ? 'end' : 'bridge')
    if (!strings.has(key)) strings.set(key, [])
    strings.get(key).push(x)
    if (x < 0) assert.ok(x < aft - 0.2)
    else assert.ok(x > boat.bridge.front)
  }
  assert.equal(strings.size, 6)
  for (const xs of strings.values()) {
    xs.sort((a, b) => a - b)
    assert.equal(xs.filter((x, i) => !i || x - xs[i - 1] > 0.1).length, 3)
  }
  // Guard the full foredeck display from the forward wire.
  const forward = bounds(geometry(deckGun))
  clear(rig, 'foredeck lead', [forward.min.x, 1, -1], [forward.max.x, forward.max.y + 0.2, 1])
})

test('two separate three-bladed meshes stay on the shaft axes at the design radius', () => {
  assert.equal(model.propellers.length, 2)
  const rotors = model.children.filter((m) => m.material.color.getHex() === paint.screw)
  assert.deepEqual(
    rotors,
    model.propellers.map((r) => r.mesh),
  )
  for (const [i, rotor] of model.propellers.entries()) {
    const { mesh } = rotor,
      { center, axis } = shaft(i === 0 ? -1 : 1)
    const v = new Vector3()
    const tips = new Set()
    let radius = 0
    for (let j = 0; j < mesh.geometry.attributes.position.count; j++) {
      mesh.getVertexPosition(j, v)
      const r = Math.hypot(v.y, v.z)
      radius = Math.max(radius, r)
      if (r > 0.80999) tips.add(Math.atan2(v.z, v.y).toFixed(4))
    }
    close(radius, 0.81)
    assert.equal(tips.size, 3)
    for (let d = 0; d < 11; d += 0.17) {
      rotor.update(d)
      close(mesh.position.distanceTo(center), 0)
      close(v.set(1, 0, 0).applyQuaternion(mesh.quaternion).distanceTo(axis), 0)
      const box = bounds(mesh)
      assert.ok(
        box.max.y < -1.52 &&
          box.min.x > -29.7 &&
          Math.min(Math.abs(box.min.z), Math.abs(box.max.z)) > 0.2,
      )
    }
  }
})

test('tops turn outboard in all modes, smoothly following travel through rebasing and changes', () => {
  const sim = new DiveController()
  sim.update((2048 - 0.05) / sim.speed)
  const [port, starboard] = model.propellers
  function advance(dt) {
    const start = sim.distance
    sim.update(dt)
    for (const rotor of [port, starboard]) {
      rotor.update(start)
      const initial = rotor.mesh.quaternion.clone()
      rotor.update(sim.distance)
      const final = rotor.mesh.quaternion.clone()
      rotor.update(sim.distance)
      close(rotor.mesh.quaternion.angleTo(final), 0)
      const change = new Quaternion().copy(initial).invert().multiply(final)
      const top = new Vector3(0, 1, 0).applyQuaternion(change)
      const sign = rotor === port ? -1 : 1
      close(Math.atan2(top.z * sign, top.y), 0.68 * (sim.distance - start))
    }
  }
  for (const mode of [...modes, 'Surface']) {
    sim.request(mode)
    while (sim.busy) advance(0.08)
    advance(0.03)
  }
})
