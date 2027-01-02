import test from 'node:test'
import assert from 'node:assert/strict'
import { dieselDrive } from '../src/interior/dieselDrive.ts'
import { DiveController } from '../src/simulation/DiveController.ts'
import { Movement } from '../src/player/Movement.ts'

test('U 570 posted speeds give the expected travel per simulated minute', () => {
  const sim = new DiveController()
  for (const [mode, knots] of Object.entries({
    Surface: 17.8,
    Periscope: 6,
    Submerged: 8,
    Deep: 4.5,
  })) {
    sim.request(mode)
    sim.update(30)
    const start = sim.distance
    sim.update(60)
    assert.ok(Math.abs(sim.distance - start - (knots * 1852) / 60) < 1e-7)
  }
})

test('both six-cylinder banks lift, freeze on diving and resume only after surfacing', () => {
  const sim = new DiveController()
  const drive = dieselDrive()
  const [arms, rods, springs, hands] = drive.group.children
  assert.deepEqual(
    [arms, rods, springs, hands].map((m) => m.count),
    [24, 24, 24, 2],
  )
  const pose = () => drive.group.children.map((m) => Array.from(m.instanceMatrix.array))
  const sample = () => Array.from({ length: 24 }, (_, i) => rods.instanceMatrix.array[i * 16 + 13])
  const cycle = [sample()]
  for (let i = 0; i < 30; i++) {
    drive.update(sim, 1 / 120)
    cycle.push(sample())
  }
  for (let j = 0; j < 24; j++) {
    const heights = cycle.map((row) => row[j])
    const stroke = Math.max(...heights) - Math.min(...heights)
    assert.ok(stroke > 0.023 && stroke < 0.025)
  }
  for (const mode of ['Periscope', 'Submerged', 'Deep', 'Surface']) {
    sim.request(mode)
    drive.update(sim, 0.05)
    const stopped = pose()
    sim.update(1)
    drive.update(sim, 1)
    assert.deepEqual(pose(), stopped)
    sim.update(30)
    drive.update(sim, 0.2)
    if (mode === 'Surface') assert.notDeepEqual(pose(), stopped)
    else assert.deepEqual(pose(), stopped)
  }
})

test('running preserves normalised diagonals and the lower crouched pace', () => {
  function step(run, crouch = false, right = 0) {
    const v = new Movement([])
    Object.assign(v.pose, { x: -11, z: 0 })
    v.crouched = crouch
    v.update(1, right, 0.05, run)
    return Math.hypot(v.pose.x + 11, v.pose.z)
  }
  assert.ok(step(true) > step(false))
  assert.ok(Math.abs(step(true) - step(true, false, 1)) < 1e-8)
  assert.equal(step(true, true), step(false, true))
})
