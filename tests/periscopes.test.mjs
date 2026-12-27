import assert from 'node:assert/strict'
import test from 'node:test'
import { Box3, Group, Vector3 } from 'three'
import { boat, instruments, scopeTop } from '../src/config/dimensions.ts'
import { viewingClearance, viewingDepth } from '../src/config/settings.ts'
import { Waterline } from '../src/environment/Waterline.ts'
import { swellAt } from '../src/environment/swell.ts'
import { DiveController, modes } from '../src/simulation/DiveController.ts'
import { createSubmarine } from '../src/submarine/model.ts'
import { clear } from './clearance.mjs'

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + ' vs ' + b)
const model = createSubmarine()
const moving = Object.values(model.periscopes).flatMap((piece) => piece.meshes)
const fixed = new Group()
for (const mesh of model.children) if (!moving.includes(mesh)) fixed.add(mesh.clone())

test('manual heights are keel referenced, and only the aft stop has a travel estimate', () => {
  const { attack, search } = instruments
  close(attack.top + boat.draught, 14.663)
  close(search.top + boat.draught, 11.999)
  close(attack.top - attack.lowered, 17 * 0.3048)
  assert.ok(attack.lowered > attack.bearing && attack.lowered - attack.bearing < 0.12)
  close(search.lowered, search.bearing)
  assert.ok(attack.x < boat.access.hatch.x && search.x > boat.access.sightX)
  assert.equal(attack.station, 'conningTower')
  assert.equal(search.station, 'control')
})

for (const scope of boat.scopes) {
  const { id, x, bearing, top } = scope
  const { meshes, setExtension, windowMesh } = model.periscopes[id]
  test(id + ' travels rigidly through a clear guide without moving any other geometry', () => {
    const stationary = model.children.filter((mesh) => !meshes.includes(mesh))
    const rest = stationary.map((mesh) => mesh.position.clone())
    const v = new Vector3()
    let radius = 0
    for (const mesh of meshes) {
      for (let j = 0; j < mesh.geometry.attributes.position.count; j++) {
        mesh.getVertexPosition(j, v)
        radius = Math.max(radius, Math.hypot(v.x, v.z))
      }
    }
    assert.ok(radius >= 0.09016 && radius < 0.094)
    // Approximate the guide bore with a conservative envelope
    // by testing a stack of narrow boxes across the swept cylinder.
    for (let i = -16; i < 16; i++) {
      const a = (i * 0.095) / 16,
        b = a + 0.095 / 16
      const half = Math.sqrt(0.095 ** 2 - Math.min(a * a, b * b))
      clear(
        fixed,
        id + ' guide',
        [x + a, boat.bridge.platform - 0.03, -half],
        [x + b, bearing + 0.012, half],
      )
    }
    clear(
      fixed,
      id + ' extension and rigging',
      [x - 0.095, bearing + 0.012, -0.095],
      [x + 0.095, top, 0.095],
    )
    for (const lift of [0, 0.25, 0.5, 0.75, 1, 0.43, 0, 1, 0]) {
      setExtension(lift)
      const bounds = new Box3()
      for (const mesh of meshes) {
        close(mesh.position.x, x)
        close(mesh.position.z, 0)
        close(mesh.position.y, scopeTop(scope, lift))
        close(mesh.quaternion.w, 1)
        assert.deepEqual(mesh.scale.toArray(), [1, 1, 1])
        bounds.expandByObject(mesh, true)
      }
      close(bounds.max.y, scopeTop(scope, lift))
      assert.ok(bounds.min.y < bearing - 0.2)
      stationary.forEach((mesh, i) => assert.ok(mesh.position.equals(rest[i])))
    }
  })

  test(id + ' window tracks the actual ZXY pose, crest clearance and narrow wake', () => {
    const sim = new DiveController(),
      water = new Waterline()
    sim.selectScope(id)
    sim.update(500)
    for (const target of ['Periscope', 'Deep', 'Periscope', 'Submerged', 'Surface']) {
      assert.ok(sim.request(target))
      for (let i = 0; i < 90; i++) {
        sim.update(sim.duration / 90)
        water.update(sim, sim.duration / 90)
        setExtension(sim.extension(id))
        model.rotation.set(sim.roll, 0, sim.pitch, 'ZXY')
        model.position.set(sim.x, sim.y, 0)
        model.updateMatrixWorld()
        const pane = new Box3().setFromObject(windowMesh, true)
        const center = pane.getCenter(new Vector3())
        const height = scopeTop(scope, sim.extension(id)) - scope.windowDrop
        const local = new Vector3(x + scope.glassX, height, 0)
        close(center.distanceTo(model.localToWorld(local)), 0)
        const sea = swellAt(center.x - sim.x + sim.distance, center.z, sim.time)
        if (center.y <= sea) close(water.scope.y, 0)
      }
      if (target === 'Periscope') {
        close(sim.depth, viewingDepth(scope))
        close(water.scope.x, x)
        for (let t = 0; t < 600; t++) {
          sim.update(0.1)
          water.update(sim, 0.1)
          close(water.scope.y, 1)
          close(sim.y + top - scope.windowDrop, viewingClearance)
          assert.ok(
            viewingClearance - swellAt(sim.distance + x + scope.glassX, 0, sim.time) > 0.038,
          )
        }
      } else {
        close(water.scope.y, 0)
        close(sim.extension(id), 0)
      }
    }
    model.rotation.set(0, 0, 0)
    model.position.set(0, 0, 0)
    model.updateMatrixWorld()
    water.dispose()
  })
}

test('selection changes at rest and an exchange never raises both instruments', () => {
  for (const start of modes) {
    const sim = new DiveController()
    assert.equal(sim.selectScope('unknown'), false)
    assert.equal(sim.selectScope('attack'), false)
    sim.request(start)
    sim.update(sim.duration)
    for (const next of ['search', 'attack', 'search']) {
      const from = sim.depth
      assert.ok(sim.selectScope(next))
      close(sim.depth, from)
      if (start !== 'Periscope') {
        assert.ok(!sim.busy)
        for (const { id } of boat.scopes) close(sim.extension(id), 0)
        continue
      }
      for (let k = 0; k < 100; k++) {
        assert.ok(sim.busy)
        assert.equal(sim.selectScope('attack'), false)
        assert.equal(sim.request('Deep'), false)
        const last = boat.scopes.map((s) => sim.extension(s.id))
        sim.update(sim.duration / 100)
        const now = boat.scopes.map((s) => sim.extension(s.id))
        close(now[0] * now[1], 0)
        now.forEach((v, i) => assert.ok(Math.abs(v - last[i]) < 0.031))
      }
      assert.ok(!sim.busy)
      close(sim.depth, viewingDepth(instruments[next]))
      close(sim.extension(next), 1)
    }
  }
})

test('the measured diameters and the five runs in US sketch 34a survive batching', () => {
  const { search, attack } = model.periscopes
  // Sample the far side of each turned profile, away from the window.
  function diameterAt(instrument, drop) {
    let radius = 0
    for (const mesh of instrument.meshes) {
      const pos = mesh.geometry.attributes.position
      for (let i = 0; i < pos.count; i++)
        if (Math.abs(pos.getY(i) + drop) < 1e-6) radius = Math.max(radius, -pos.getX(i))
    }
    return radius * 2
  }
  close(diameterAt(search, 0.017), 4 * 0.0254)
  close(diameterAt(attack, 0.003) * Math.PI, (5 + 5 / 16) * 0.0254)
  close(diameterAt(attack, 5.25 * 0.0254) * Math.PI, (3 + 29 / 32) * 0.0254)
  // Count angular clusters across the tapered wire span between D and C.
  const angles = []
  for (const mesh of attack.meshes) {
    const pos = mesh.geometry.attributes.position
    for (let i = 0; i < pos.count; i++) {
      if (Math.abs(pos.getY(i) + 0.635) < 0.01) angles.push(Math.atan2(pos.getZ(i), pos.getX(i)))
    }
  }
  angles.sort((a, b) => a - b)
  const gaps = angles.filter((a, i) => (angles[i + 1] ?? angles[0] + 2 * Math.PI) - a > 0.5)
  assert.equal(gaps.length, 5)
})
