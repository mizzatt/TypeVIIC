import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Vector3, Ray, Raycaster } from 'three'
import { boat, section, stations, deckStations } from '../src/config/dimensions.ts'
import { Parts, paint } from '../src/submarine/parts.ts'
import { hull, profile } from '../src/submarine/hull.ts'
import { stern } from '../src/submarine/stern.ts'
import { tankProfile, saddleCovers } from '../src/submarine/saddles.ts'
import { shutters } from '../src/submarine/shutters.ts'
import { createSurfaces } from '../src/submarine/surfaces.ts'
import { DiveController } from '../src/simulation/DiveController.ts'
import { createPropeller } from '../src/submarine/propellers.ts'

function build(fn) {
  const m = new Parts()
  fn(m)
  return m.finish()
}
const shell = build(hull)
const gear = build(stern)
const surfaces = createSurfaces()
const { forward, aft, rudders } = surfaces
const blades = [...forward, ...aft, ...rudders]
const close = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, a + ' vs ' + b)

// AABB rejection, then intersect edges in both directions. This checks
// transverse crossings, not coplanar contact or containment.
function faces(mesh) {
  mesh.updateMatrixWorld()
  const p = mesh.geometry.attributes.position,
    t = mesh.geometry.index.array
  const v = Array.from({ length: p.count }, (_, i) =>
    new Vector3().fromBufferAttribute(p, i).applyMatrix4(mesh.matrixWorld),
  )
  const out = []
  for (let i = 0; i < t.length; i += 3) {
    const tri = [v[t[i]], v[t[i + 1]], v[t[i + 2]]]
    out.push({ tri, box: new Box3().setFromPoints(tri) })
  }
  return out
}
const edge = new Ray(),
  point = new Vector3()
function crosses(a, b) {
  for (let i = 0; i < 3; i++) {
    edge.origin.copy(a[i])
    edge.direction.subVectors(a[(i + 1) % 3], a[i])
    if (
      edge.intersectTriangle(...b, false, point) &&
      point.distanceToSquared(a[i]) <= edge.direction.lengthSq()
    )
      return true
  }
  return false
}
function checkClear(mesh, obstacles) {
  const outer = new Box3().setFromObject(mesh, true)
  const near = obstacles.filter((f) => f.box.intersectsBox(outer))
  for (const a of faces(mesh))
    for (const b of near) {
      if (!a.box.intersectsBox(b.box)) continue
      if (crosses(a.tri, b.tri) || crosses(b.tri, a.tri))
        assert.fail(mesh.name + ' crosses gear at ' + point.toArray())
    }
}

test('swept blades clear the hull, guards, arms, propellers and one another', () => {
  // The bare journals intentionally enter the blades. Keep guards and stays in the test.
  const fixed = [
    ...shell.children,
    ...gear.children.filter((m) => m.material.color.getHex() !== paint.rail),
  ].flatMap(faces)
  const props = [-1, 1].map(createPropeller)
  for (let i = -6; i <= 6; i++) {
    for (const p of props) p.update(1 + i * 0.3)
    const obstacles = fixed.concat(...props.map((p) => faces(p.mesh)))
    surfaces.pose(i / 6, i / 6)
    for (const mesh of blades) {
      checkClear(mesh, obstacles)
      obstacles.push(...faces(mesh))
    }
  }
})

test('the tips, stocks and bearings stay registered at intermediate deflections', () => {
  const fixture = gear.children.map((m) => m.matrix.clone())
  for (const value of [0, 0.5, 1, -1, -0.5, 0]) {
    surfaces.pose(value, 0)
    for (const [pair, stock, angle] of [
      [forward, boat.forePlane, -8],
      [aft, boat.aftPlane, 7],
    ]) {
      for (const [i, m] of pair.entries()) {
        const side = i ? 1 : -1
        close(m.rotation.z, (value * angle * Math.PI) / 180)
        m.updateMatrixWorld()
        for (const end of [stock.root, stock.tip]) {
          const expected = new Vector3(stock.x, stock.y, end * side)
          close(m.localToWorld(new Vector3(0, 0, end * side)).distanceTo(expected), 0)
          const hit = new Raycaster(expected, new Vector3(0, 0, side), 0, 0.1).intersectObject(gear)
          assert.ok(hit.length, 'missing journal at ' + expected.toArray())
        }
      }
    }
    for (const m of rudders) close(m.rotation.y, 0)
    surfaces.pose(0, value)
    for (const [i, m] of rudders.entries()) {
      close(m.rotation.y, (value * 10 * Math.PI) / 180)
      for (const y of [boat.rudder.head, boat.rudder.foot]) {
        const v = new Vector3(boat.rudder.x, y, boat.rudder.z * (i ? 1 : -1))
        close(m.localToWorld(new Vector3(0, y, 0)).distanceTo(v), 0)
        assert.ok(new Raycaster(v, new Vector3(0, 1, 0), 0, 0.15).intersectObject(gear).length)
      }
    }
    for (const m of [...forward, ...aft]) close(m.rotation.z, 0)
    gear.updateMatrixWorld()
    gear.children.forEach((mesh, i) => assert.ok(mesh.matrix.equals(fixture[i])))
  }
})

test('depth changes and both scope exchanges ease to neutral without accumulation', () => {
  const sim = new DiveController()
  for (let cycle = 0; cycle < 2; cycle++) {
    for (const goal of ['Periscope', 'search', 'attack', 'Submerged', 'Deep', 'Surface']) {
      const depth = sim.depth
      assert.ok(['search', 'attack'].includes(goal) ? sim.selectScope(goal) : sim.request(goal))
      close(sim.planeCue, 0)
      const sign = Math.sign(sim.depthFor(sim.target) - depth)
      for (let i = 1; i <= 40; i++) {
        sim.update(sim.duration / 40)
        close(sim.planeCue, sign * Math.sin((Math.PI * i) / 40) ** 2)
        surfaces.pose(sim.planeCue)
        close(forward[0].rotation.z, (-8 * sim.planeCue * Math.PI) / 180)
      }
      assert.ok(!sim.busy)
      close(sim.planeCue, 0)
    }
  }
})

test('crown and foot land on the core, with no detached end caps', () => {
  for (const st of stations) {
    const [x, width] = st
    const path = tankProfile(st, 1)
    if (x < -16.25 || x > 16.24) {
      assert.equal(path.length, 0)
      continue
    }
    const row = profile(st, 1)
    for (const [, y, z] of [path[0], path.at(-1)]) {
      const i = row.findIndex((v) => v[1] <= y)
      const a = row[i - 1],
        b = row[i]
      const core = a[2] + ((b[2] - a[2]) * (y - a[1])) / (b[1] - a[1])
      assert.ok(core > z && core - z < 0.012)
    }
    close(Math.max(...path.map((v) => v[2])), width, 0.021)
  }
  assert.equal(saddleCovers.length, 5)
  assert.equal(saddleCovers.filter(([, a, b]) => a === b).length, 2)
  for (const [x, y] of [
    [-11.1, 0.32],
    [-0.6, 0.47],
    [7.5, 0.43],
  ])
    close(Math.max(...tankProfile(section(x), 1).map((v) => v[1])), y, 0.085)
})

test('four closed cheek panels stay on separate skins and a single counter panel spans the keel line', () => {
  const { upper, lower, stern } = shutters
  assert.ok(upper.v - upper.halfWidth > lower.v + lower.halfWidth)
  for (const d of [upper, lower])
    for (const side of [-1, 1]) {
      for (const dx of [-1, 0, 1])
        for (const dy of [-1, 0, 1]) {
          const x = d.x + dx * d.halfLength,
            y = d.v + dy * d.halfWidth
          if (d === lower && dx === 1 && dy === -1) continue // cutaway at the forefoot
          const hit = new Raycaster(
            new Vector3(x, y, side * 2),
            new Vector3(0, 0, -side),
          ).intersectObject(shell)[0]
          assert.ok(hit && hit.point.z * side > 0.12)
        }
    }
  for (const dx of [-1, 0, 1])
    for (const dz of [-1, 0, 1]) {
      const p = new Vector3(stern.x + dx * stern.halfLength, -3, dz * stern.halfWidth)
      const hit = new Raycaster(p, new Vector3(0, 1, 0)).intersectObject(shell)[0]
      assert.ok(hit && hit.point.y < -0.68)
    }
})

test('extra underwater frames lie on the existing deck and flood band edges', () => {
  for (const st of stations) {
    if (deckStations.includes(st)) continue
    const hi = deckStations.findIndex((row) => row[0] > st[0])
    const a = deckStations[hi - 1],
      b = deckStations[hi]
    const u = (st[0] - a[0]) / (b[0] - a[0])
    for (const j of [2, 3]) close(st[j], a[j] + (b[j] - a[j]) * u)
  }
  assert.ok(deckStations.length < stations.length)
})
