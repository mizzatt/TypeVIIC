import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { Compartment, c } from '../src/interior/Compartment.ts'
import { forwardQuarters, bowRoom } from '../src/interior/quarters.ts'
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
const panels = room.parts.filter((p) => p.g.type === 'PlaneGeometry' && p.size.y > 1.4)
function minWidth({ g }) {
  const stride = g.parameters.widthSegments + 1,
    p = g.attributes.position
  let min = Infinity
  for (let j = 0; j < p.count; j += stride) {
    let width = 0
    for (let i = j + 1; i < j + stride; i++)
      width += Math.hypot(p.getX(i) - p.getX(i - 1), p.getZ(i) - p.getZ(i - 1))
    min = Math.min(width, min)
  }
  return min
}
test('gathered panels retain cloth across the full opening at every height', () => {
  assert.equal(panels.length, 3)
  const wc = panels.find((p) => p.mid.x > 12)
  const jambs = room.parts
    .filter(
      (p) =>
        p.color === c.trim && p.mid.x > 12.5 && Math.abs(p.mid.z + 0.515) < 0.001 && p.size.y > 1.6,
    )
    .sort((a, b) => a.mid.x - b.mid.x)
  assert.equal(jambs.length, 2)
  const gap = jambs[1].box.min.x - jambs[0].box.max.x
  assert.ok(minWidth(wc) > gap + 0.06)
  assert.ok(wc.box.min.y > -1.89 && wc.box.min.y < -1.8 && wc.box.max.y > -0.36)
  assert.ok(wc.box.min.z > jambs[0].box.max.z && wc.box.max.z < -0.36)
  assert.ok(panels.filter((p) => p !== wc).reduce((a, p) => a + minWidth(p), 0) > 1.99)
  for (const panel of panels) {
    const neighbours = room.parts.filter(
      (p) => p.color !== panel.color && p.color !== c.brass && p.box.intersectsBox(panel.box),
    )
    assert.deepEqual(
      neighbours.map((p) => p.mid.toArray()),
      [],
    )
    const v = new Movement(room.blocks)
    assert.ok(!v.collision.clear({ ...v.pose, x: panel.mid.x, z: panel.mid.z }, true))
    assert.ok(v.collision.clear({ ...v.pose, x: panel.mid.x, z: 0 }, true))
    if (panel.mid.x < 9)
      assert.ok(v.collision.clear({ ...v.pose, x: panel.mid.x, z: -0.157 }, true))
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
