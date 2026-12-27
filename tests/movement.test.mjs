import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { DiveController, modes } from '../src/simulation/DiveController.ts'
import { camera, dive, attackScope, ocean } from '../src/config/settings.ts'
import { boat } from '../src/config/dimensions.ts'
import { followOrbit } from '../src/camera/framing.ts'
import { createSubmarine } from '../src/submarine/model.ts'
import { Waterline } from '../src/environment/Waterline.ts'

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, `${a} != ${b}`)
function settled(mode) {
  const sim = new DiveController()
  sim.request(mode)
  sim.update(sim.duration + 2)
  return sim
}
for (const start of modes)
  for (const end of modes) {
    if (start === end) continue
    test(
      start + ' to ' + end + ' tracks the boat and settles without a depth or speed discontinuity',
      () => {
        const sim = settled(start)
        const direction = Math.sign(dive.depths[end] - dive.depths[start])
        const before = sim.distance
        assert.ok(sim.request(end))
        assert.equal(sim.state, direction === 1 ? 'Submerging' : 'Surfacing')
        assert.equal(sim.progress, 0)
        const duration = sim.duration
        let deepestAngle = 0
        for (let i = 1; i <= 240; i++) {
          const { depth, pitch, distance, speed } = sim
          assert.equal(sim.mode, start)
          for (const other of modes) assert.equal(sim.request(other), false)
          assert.equal(sim.target, end)
          sim.update(duration / 240)
          close(sim.progress, i / 240)
          assert.ok(sim.distance > distance && direction * (sim.depth - depth) >= -1e-9)
          assert.ok(Math.abs(pitch - sim.pitch) < 0.008 && Math.abs(speed - sim.speed) < 0.04)
          deepestAngle = Math.max(deepestAngle, -direction * sim.pitch)
          const eye = new Vector3(0, 0, 70)
          followOrbit(eye, sim.depth, sim.x, sim.pitch)
          close(eye.x, sim.x)
          close(eye.y, camera.target[1] - sim.depth)
          close(eye.z, 70)
          assert.ok(Number.isFinite(sim.roll + sim.y))
        }
        assert.ok(deepestAngle > 0.1)
        assert.equal(sim.state, end)
        assert.equal(sim.depth, dive.depths[end])
        assert.equal(sim.speed, dive.speeds[end])
        assert.ok(Math.abs(sim.pitch) <= ocean.pitch)
        close(sim.distance - before, (duration * (dive.speeds[start] + dive.speeds[end])) / 2)
      },
    )
  }

test('continuous travel is stable across frame partitions, invalid inputs and origin shifts', () => {
  const a = settled('Surface'),
    b = settled('Surface')
  assert.equal(a.request('unknown'), false)
  for (const sim of [a, b]) sim.request('Deep')
  for (const dt of [NaN, Infinity, -Infinity, 0, -1]) a.update(dt)
  for (let n = 0; n < 2000; n++) a.update(0.027)
  b.update(54)
  close(a.distance, b.distance)
  assert.equal(a.mode, 'Deep')
  a.update(8000)
  assert.ok(a.distance > dive.originInterval && a.x >= 0 && a.x < dive.originInterval)
  const eye = new Vector3(0, 0, 40)
  followOrbit(eye, a.depth, a.x, a.pitch)
  close(eye.x, a.x)
})

test('periscope running exposes one head through the swell and emits a narrow wake', () => {
  const sim = settled('Periscope')
  const amplitude = ocean.swell * (1 + 0.53 + 0.26)
  assert.ok(boat.bridge.top + amplitude < sim.depth)
  assert.deepEqual(
    boat.scopes.filter((scope) => scope.top + amplitude > sim.depth),
    [attackScope],
  )
  assert.ok(attackScope.top - sim.depth > amplitude)
  const water = new Waterline()
  water.update(sim, 0.1)
  close(water.scope.x, attackScope.x)
  assert.equal(water.scope.y, 1)
  assert.ok(water.sources.w > 0 && water.sources.x + water.sources.y + water.sources.z === 0)
  water.dispose()
})

test('pitch moves wet contact aft on diving, forward on surfacing and old foam clears', () => {
  const sim = settled('Surface'),
    water = new Waterline()
  water.update(sim, 0.1)
  assert.ok(water.sources.x > 0.8 && water.sources.y > 0.8)
  const behind = () => water.trail.image.data.some((v) => v > 0)
  assert.ok(behind())
  for (const target of ['Periscope', 'Surface']) {
    assert.ok(sim.request(target))
    const dt = sim.duration / 100
    let checked = false
    for (let i = 0; i < 100; i++) {
      sim.update(dt)
      water.update(sim, dt)
      if (Math.abs(sim.depth - 1.75) < 0.08) {
        const active = water.points.filter((p) => p.z > 0.45)
        const mean = active.reduce((sum, p) => sum + p.x, 0) / active.length
        assert.ok(target === 'Surface' ? mean > 3 : mean < -3)
        assert.ok(active.some((p) => p.w > 0))
        checked = true
      }
    }
    assert.ok(checked)
  }
  sim.request('Deep')
  for (let i = 0; i < 200; i++) {
    sim.update(0.5)
    water.update(sim, 0.5)
  }
  assert.equal(water.sources.length(), 0)
  assert.equal(behind(), false)
  water.dispose()
})

for (const scope of boat.scopes)
  test(
    'only the raised ' + scope.id + ' scope clears the animated waterline on the assembled model',
    () => {
      const sim = new DiveController()
      sim.selectScope(scope.id)
      sim.request('Periscope')
      sim.update(sim.duration)
      const model = createSubmarine()
      const amplitude = ocean.swell * (1 + 0.53 + 0.26)
      const active = model.periscopes[scope.id]
      active.setExtension(sim.extension(scope.id))
      model.updateMatrixWorld()
      const pos = new Vector3()
      for (const mesh of model.children) {
        mesh.geometry.computeBoundingBox()
        const bounds = mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld)
        if (!active.meshes.includes(mesh)) assert.ok(bounds.max.y < sim.depth - amplitude)
        else if (mesh === active.windowMesh) {
          assert.ok(bounds.min.y > sim.depth + amplitude)
          close(bounds.getCenter(pos).y, scope.top - scope.windowDrop)
        }
      }
    },
  )
