import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { Compartment, c } from '../src/interior/Compartment.ts'
import { forwardQuarters, bowRoom } from '../src/interior/quarters.ts'
import { accommodationLights } from '../src/interior/accommodationLights.ts'
import { Movement } from '../src/player/Movement.ts'
import { foreRoom } from '../src/config/dimensions.ts'

// Keep the individual placed bounds before static batching. Test specific
// unrelated neighbours, since screws, sockets and upholstery share volumes.
function capture(build) {
  const m = new Compartment(),
    parts = []
  m.add = (color, g, at = [0, 0, 0]) => {
    g.translate(...at)
    g.computeBoundingBox()
    const box = g.boundingBox
    parts.push({
      color,
      g,
      box,
      size: box.getSize(new Vector3()),
      mid: box.getCenter(new Vector3()),
    })
  }
  build(m)
  return { parts, blocks: m.blocks }
}
const room = capture(forwardQuarters),
  bow = capture(bowRoom)

test('forward screens have no speculative drapes or retained curtain footprints', () => {
  const visitor = new Movement(room.blocks)
  for (const { g, box } of room.parts) {
    if (g.type === 'PlaneGeometry') assert.ok(box.max.y < -1.25, 'hanging panel')
  }
  for (const [x, z] of [
    [6.672, -0.351],
    [8.2, -0.157],
    [11.599, -0.658],
    [11.461, 0.658],
    [12.65, -0.413],
  ]) {
    assert.ok(
      !room.blocks.some((b) => Math.abs(x - b.x) < b.length / 2 && Math.abs(z - b.z) < b.width / 2),
      'stale footprint at ' + x,
    )
  }
  assert.ok(visitor.collision.clear({ ...visitor.pose, x: 6.672, z: -0.157 }, true))
  assert.ok(!visitor.collision.clear({ ...visitor.pose, x: 12.86, z: -0.54 }, true))
})
test('local lamps seat flush against the sloped boards and keep glass clear of furniture', () => {
  const fittings = capture((m) => accommodationLights(m, m)).parts
  const plates = fittings.filter((p) => p.color === c.casting)
  assert.equal(plates.length, 4)
  for (const plate of plates) {
    const { g, mid } = plate,
      p = g.attributes.position
    const lens = fittings.find(
      (f) => f.color === c.lamp && Math.abs(f.mid.x - mid.x) < 0.001 && f.mid.z * mid.z > 0,
    )
    assert.ok(lens)
    const slope = 0.171 / 0.695
    const offset = []
    for (let i = 0; i < p.count; i++) {
      const panel = -0.174 - slope * (Math.abs(p.getZ(i)) - 0.335) - 0.01 * Math.hypot(1, slope)
      offset.push(p.getY(i) - panel)
    }
    assert.ok(Math.max(...offset) > 0 && Math.max(...offset) < 0.004)
    assert.ok(Math.abs(mid.z) > 0.7 && Math.abs(mid.z) < 0.99)
    assert.ok(!room.parts.some((f) => lens.box.intersectsBox(f.box)))
  }
})
test('six individual berth posts and a clear partition at the listening room', () => {
  const posts = room.parts.filter((p) => p.color === c.tin && Math.abs(p.size.y - 0.935) < 0.001)
  assert.equal(posts.length, 6)
  assert.equal(new Set(posts.map((p) => p.mid.toArray().join())).size, 6)
  const locker = room.blocks.find(
    (p) => p.x > 8.65 && p.x < 9 && p.z > 0 && p.width > 0.3 && p.width < 0.4,
  )
  assert.ok(locker.x - locker.length / 2 > 8.682)
})
test('all twelve bow mattresses clear the outboard pulls and doors', () => {
  const pads = bow.parts.filter(
    (p) => p.g.type === 'BoxGeometry' && p.size.x > 1.7 && [c.canvas, c.ticking].includes(p.color),
  )
  assert.equal(pads.length, 12)
  const lockers = bow.parts.filter(
    (p) => Math.abs(p.mid.z) > 1.2 && [c.bronze, c.board].includes(p.color),
  )
  assert.ok(lockers.length >= 36)
  for (const pad of pads) for (const part of lockers) assert.ok(!part.box.intersectsBox(pad.box))
})
test('upper pipe runs reach the crosspiece separately on both sides', () => {
  for (const s of [-1, 1]) {
    const pipes = bow.parts.filter(
      (p) =>
        p.mid.x > foreRoom.face &&
        Math.abs(p.mid.x - 21.31) < 0.001 &&
        p.g.type === 'TubeGeometry' &&
        s * p.mid.z > 0.8 &&
        p.size.y > 0.32 &&
        p.size.y < 0.65,
    )
    assert.equal(pipes.length, 3)
    for (const pipe of pipes) {
      assert.ok(Math.abs(pipe.box.min.y + 1.325) < 0.001)
      const curve = pipe.g.parameters.path
      const header = bow.parts.find(
        (p) =>
          p.color === c.casting &&
          Math.abs(p.mid.x - 21.33) < 0.001 &&
          s * p.mid.z > 0.9 &&
          p.size.z > 0.35,
      )
      assert.ok(header.box.containsPoint(curve.getPoint(1)))
      for (const other of pipes)
        if (pipe !== other) {
          const points = other.g.parameters.path.getPoints(32)
          for (const pt of curve.getPoints(32))
            assert.ok(
              points.every(
                (q) => q.distanceTo(pt) > pipe.g.parameters.radius + other.g.parameters.radius,
              ),
            )
        }
    }
  }
})
