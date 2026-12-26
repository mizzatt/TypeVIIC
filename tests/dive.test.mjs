import test from 'node:test'
import assert from 'node:assert/strict'
import { DiveController } from '../src/simulation/DiveController.ts'
import { dive, camera } from '../src/config/settings.ts'
import { boat, section, stations } from '../src/config/dimensions.ts'

test('starts surfaced and ignores invalid elapsed times and conflicting requests', () => {
  const sim = new DiveController()
  assert.equal(sim.state, 'Surface')
  assert.equal(sim.depth, 0)
  assert.equal(sim.request('Surface'), false)
  assert.equal(sim.request('Submerged'), true)
  sim.update(sim.duration * 0.4)
  const before = sim.depth
  assert.equal(sim.request('Surface'), false)
  assert.equal(sim.request('Submerged'), false)
  sim.update(-4)
  sim.update(NaN)
  assert.equal(sim.depth, before)
  sim.update(sim.duration)
  assert.equal(sim.depth, dive.depths.Submerged)
})

test('round trips are monotonic and settle exactly', () => {
  const sim = new DiveController()
  for (let trip = 0; trip < 4; trip++) {
    for (const down of [true, false]) {
      const mode = down ? 'Submerged' : 'Surface'
      assert.ok(sim.request(mode))
      assert.equal(sim.state, down ? 'Submerging' : 'Surfacing')
      for (let n = 0; n < 50; n++) {
        const last = sim.depth
        sim.update(sim.duration / 50)
        assert.ok(down ? sim.depth >= last : sim.depth <= last)
        assert.ok(sim.depth >= 0 && sim.depth <= dive.depths.Submerged)
      }
      sim.update(0.01)
      assert.equal(sim.state, mode)
      assert.equal(sim.depth, down ? dive.depths.Submerged : 0)
      assert.equal(sim.busy, false)
    }
  }
})

test('stations span design dimensions and deep orbit stays below water', () => {
  assert.equal(stations.at(-1)[0] - stations[0][0], boat.length)
  assert.equal(Math.max(...stations.map((s) => 2 * s[1])), boat.beam)
  assert.equal(section(0)[4], -boat.draught)
  assert.ok(dive.depths.Deep > camera.maxRadius + camera.target[1])
  for (let i = 1; i < stations.length; i++) assert.ok(stations[i][0] > stations[i - 1][0])
})

import { focusOffset, safeRadius } from '../src/camera/framing.ts'

test('close-up orbits remain beyond the hull at both ends', () => {
  for (const x of [-1, 1]) {
    assert.equal(Math.abs(focusOffset(x, camera.minRadius)), 0)
    assert.ok(safeRadius(x, 0, 0, 0) > boat.length / 2)
    assert.equal(focusOffset(-x, 80), -focusOffset(x, 80))
  }
  assert.ok(safeRadius(0, 0, 1, 0) < camera.minRadius)
})
