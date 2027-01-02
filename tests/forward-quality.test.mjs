import { control } from '../src/interior/control.ts'
import { doorTrim, services } from '../src/interior/services.ts'
import { openings, pressureSection, floor } from '../src/interior/layout.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { Compartment, c } from '../src/interior/Compartment.ts'
import { forwardQuarters, bowRoom, aftQuarters } from '../src/interior/quarters.ts'
import { accommodationLights } from '../src/interior/accommodationLights.ts'
import { Movement } from '../src/player/Movement.ts'
import { bulkhead } from '../src/interior/structure.ts'
import { privacy } from '../src/interior/privacy.ts'
import { sole } from '../src/interior/joinery.ts'
import { accommodation, foreRoom } from '../src/config/dimensions.ts'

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

test('nine gathered curtains clear furnishings and terminate at the sole or berth fascia', () => {
  const cloth = capture(privacy)
  const panels = room.parts.filter((p) => p.g.type === 'PlaneGeometry' && p.size.y > 0.5)
  assert.equal(panels.length, 9)
  assert.equal(cloth.blocks.length, panels.length)
  const furniture = room.parts.filter(
    (p) =>
      !cloth.parts.some((q) => q.color === p.color && q.mid.equals(p.mid) && q.size.equals(p.size)),
  )
  for (const [i, { box, mid }] of panels.entries()) {
    assert.ok(room.blocks.some((b) => b.x === cloth.blocks[i].x && b.z === cloth.blocks[i].z))
    const deck = mid.x < 8 || mid.x > 12.5
    const upper = box.min.y > -1.1
    const base = deck ? sole : upper ? accommodation.upper - 0.047 : accommodation.lower - 0.055
    const hem = box.min.y - base
    assert.ok(deck ? hem > 0.021 && hem < 0.04 : Math.abs(hem) < 0.011)
    assert.ok(box.max.y > -0.36 || Math.abs(box.max.y - (accommodation.upper - 0.11)) < 0.002)
    const block = cloth.blocks[i]
    assert.ok(Math.abs(block.z) - block.width / 2 > 0.3)
    for (const v of [box.min, box.max]) {
      assert.ok(Math.abs(v.x - block.x) <= block.length / 2)
      assert.ok(Math.abs(v.z - block.z) <= block.width / 2)
    }
    for (const part of furniture)
      assert.ok(!box.intersectsBox(part.box), 'curtain ' + i + ' hits ' + part.mid.toArray())
  }
  assert.ok(panels[0].box.max.x < 6.85)
  assert.ok(panels.at(-1).box.max.x < 12.73)
})
test('open curtains leave the approach and berth access clear', () => {
  const visitor = new Movement(room.blocks)
  for (const [x, z] of [
    [7.05, -0.351],
    [8.2, -0.157],
    [11.599, -0.658],
    [11.461, 0.658],
    [12.776, -0.413],
  ]) {
    assert.ok(
      !room.blocks.some((b) => Math.abs(x - b.x) < b.length / 2 && Math.abs(z - b.z) < b.width / 2),
      'blocked at ' + x,
    )
  }
  assert.ok(visitor.collision.clear({ ...visitor.pose, x: 6.672, z: -0.157 }, true))
  assert.ok(!visitor.collision.clear({ ...visitor.pose, x: 12.86, z: -0.54 }, true))
})
test('WC curtain and pump stay beyond the complete forward door sweep', () => {
  const door = bulkhead(
    new Compartment(),
    openings.find((d) => d.frame === 63),
  )
  door.updateMatrixWorld()
  let radius = 0,
    top = -Infinity
  const v = new Vector3()
  door.traverse((o) => {
    if (!o.isMesh) return
    const p = o.geometry.attributes.position
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).sub(door.position)
      top = Math.max(top, v.y)
      radius = Math.max(radius, Math.hypot(v.x, v.z))
    }
  })
  assert.ok(radius > 0.5)
  const limit = door.position.z - radius
  const fittings = room.parts.filter((p) => p.mid.x > 12.5 && p.mid.z < 0)
  assert.ok(fittings.length > 30)
  for (const part of fittings) assert.ok(part.box.min.y > top || part.box.max.z < limit)
})
test('sanitary selector and hand lever remain separate and behind the jamb', () => {
  const grips = room.parts.filter((p) => p.color === c.black && p.mid.x > 12.9 && p.mid.z < -0.5)
  assert.equal(grips.length, 2)
  assert.ok(!grips[0].box.intersectsBox(grips[1].box))
  for (const { box } of grips) {
    assert.ok(box.max.z < -0.63)
    assert.ok(box.min.x > 12.995)
  }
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

test('washroom supports stay underneath the ceramic interiors and clear the entrance', () => {
  const bowls = room.parts.filter(
    (p) => p.color === c.chalk && p.g.type === 'LatheGeometry' && p.mid.x > 12.5,
  )
  assert.equal(bowls.length, 2)
  for (const bowl of bowls) {
    const supports = room.parts.filter(
      (p) =>
        [c.rib, c.casting, c.iron].includes(p.color) &&
        p.size.x > 0.1 &&
        p.mid.y < bowl.mid.y &&
        p.box.intersectsBox(bowl.box),
    )
    assert.ok(supports.length)
    for (const support of supports) assert.ok(support.box.max.y <= bowl.box.min.y + 0.015)
    assert.ok(bowl.box.max.z < -0.55)
  }
})

test('quilt faces turn down outside the mattresses and inboard rails', () => {
  const quilts = bow.parts.filter(
    (p) =>
      p.g.type === 'PlaneGeometry' &&
      p.size.x > 0.9 &&
      p.size.x < 1.2 &&
      p.mid.x > 14 &&
      p.mid.x < 20,
  )
  assert.equal(quilts.length, 8)
  for (const { g, mid } of quilts) {
    const base = foreRoom.tiers.find((y) => Math.abs(mid.y - y) < 0.19)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const z = Math.abs(p.getZ(i)),
        h = p.getY(i) - base
      if (z >= 0.674) assert.ok(h > 0.122)
      if (h < 0.04) assert.ok(z < foreRoom.front - 0.025)
    }
  }
})

test('both potato crates retain the nested load inside the end boards and below the rim', () => {
  for (const [x, y] of [
    [13.785, -1.63],
    [20.279, -1.902],
  ]) {
    const load = bow.parts.filter(
      (p) => p.g.type === 'IcosahedronGeometry' && Math.abs(p.mid.x - x) < 0.25 && p.mid.z > 0,
    )
    assert.equal(load.length, 25)
    for (const { box } of load) {
      assert.ok(box.min.y > y + 0.024 && box.max.y < y + 0.234)
      assert.ok(box.min.x > x - 0.227 && box.max.x < x + 0.227)
      assert.ok(box.min.z > 0.732 && box.max.z < 1.132)
    }
  }
})

test('switch enclosure and radio screen flank the offset hatch tread', () => {
  const d = openings.find((d) => d.frame === 50.5)
  const trim = capture(doorTrim).parts.filter((p) => p.mid.x > d.x && p.mid.x < d.x + 0.5)
  const tread = trim.find((p) => p.color === c.iron && p.size.z > 1)
  assert.ok(Math.abs(tread.mid.z - d.z) < 0.001)
  assert.ok(!trim.some((p) => p.size.y > 0.5))
  const cabinet = room.blocks.find((b) => b.x > 5.8 && b.x < 6.4 && b.z < -0.9)
  assert.ok(cabinet.z + cabinet.width / 2 < tread.box.min.z)
  assert.ok(!room.parts.some((p) => p.box.intersectsBox(tread.box)))
})

test('each stacked berth has two independent tracks confined to its frame', () => {
  const { parts } = capture(privacy)
  const a = accommodation
  for (const [lo, hi, side] of [
    [a.opposite, a.chiefs, 1],
    [a.chiefs, a.stores, -1],
    [a.chiefs, a.stores, 1],
  ]) {
    const bay = parts.filter((p) => p.mid.x > lo && p.mid.x < hi && p.mid.z * side > 0)
    const rails = bay.filter((p) => p.color === c.iron && p.size.x > 1)
    const cloth = bay.filter((p) => p.g.type === 'PlaneGeometry').sort((p, q) => q.mid.y - p.mid.y)
    assert.equal(rails.length, 2)
    assert.equal(cloth.length, 2)
    assert.ok(cloth[0].box.min.y > cloth[1].box.max.y)
    for (const { box } of rails) {
      assert.ok(Math.abs(box.min.x - lo - 0.0415) < 0.00001)
      assert.ok(Math.abs(box.max.x - hi + 0.0415) < 0.00001)
    }
    for (const { box } of cloth) {
      assert.ok(box.min.x > lo + 0.0415 && box.max.x < hi - 0.0415)
      assert.equal(rails.filter((p) => Math.abs(p.mid.y - box.max.y - 0.014) < 0.001).length, 1)
    }
  }
})

const mess = capture(aftQuarters)

test('U 570 mess has two pairs per side, with upper guards clear of the mattresses', () => {
  const beds = mess.parts.filter((p) => p.color === c.ticking && p.size.x > 1.6 && p.size.z > 0.5)
  const rails = mess.parts.filter((p) => p.color === c.nickel && p.size.x > 1.6)
  assert.equal(beds.length, 8)
  assert.equal(rails.length, 8)
  for (const s of [-1, 1]) {
    for (const x of [-5.03, -3.24]) {
      const pair = beds.filter((p) => p.mid.z * s > 0 && Math.abs(p.mid.x - x) < 0.02)
      assert.equal(pair.length, 2)
      assert.ok(pair[1].box.min.y - pair[0].box.max.y > 0.6)
      for (const p of pair) assert.ok(rails.every((r) => !r.box.intersectsBox(p.box)))
    }
  }
})

test('galley plates follow the surveyed inch diameters and leave the basin clear', () => {
  const plates = mess.parts.filter(
    (p) => p.color === c.black && p.size.x > 0.2 && Math.abs(p.size.y - 0.027) < 0.001,
  )
  assert.equal(plates.length, 3)
  plates.forEach((p, i) => {
    assert.ok(Math.abs(p.size.x - [0.2921, 0.2921, 0.2032][i]) < 0.0001)
    assert.ok(p.box.max.x < -6.56 && p.mid.z < 0)
    for (const other of plates.slice(i + 1)) assert.ok(!p.box.intersectsBox(other.box))
  })
})

test('room III fittings remain between the doors, inside the shell and outside the passage', () => {
  for (const { box } of mess.parts) {
    assert.ok(box.min.x > -7.5 && box.max.x < -2.28)
    assert.ok(box.min.z > 0.38 || box.max.z < -0.38)
    assert.ok(box.min.y >= floor(-5) - 0.001)
    for (const x of [box.min.x, box.max.x]) {
      const { centerY, radius } = pressureSection(x)
      assert.ok(
        Math.hypot(box.max.y - centerY, Math.max(Math.abs(box.min.z), Math.abs(box.max.z))) <
          radius,
      )
    }
  }
})

test('frame 39 fittings stay on their own side of the control room bulkhead', () => {
  const i = openings.findIndex((d) => d.frame === 39)
  const d = openings[i]
  const rim = d.x + d.dish
  const wall = pressureSection(rim)
  for (const { box } of capture((m) => services(m, i)).parts)
    assert.ok(box.max.x < rim, 'mess ceiling services must end before the hull strap')
  const trim = capture(doorTrim).parts.filter((p) => p.mid.x < d.x && p.mid.x > d.x - 0.5)
  assert.ok(!trim.some((p) => p.size.y > 0.5), 'straight posts cut through the curved return')
  const tread = trim.find((p) => p.color === c.iron && p.size.z > 1)
  assert.ok(Math.abs(tread.mid.z - d.z) < 0.001)
  // At each mounting depth the dish is an offset circle. A fastener may
  // seat in the plate but must not break through the mess-facing skin.
  for (const { g, box } of capture(control).parts) {
    if (box.min.x >= d.x - 0.011) continue
    const p = g.attributes.position
    for (let k = 0; k < p.count; k++) {
      const depth = (p.getX(k) - d.x + 0.011) / d.dish
      if (depth <= 0) continue
      const t = Math.sqrt(depth)
      const y = d.y + t * (wall.centerY - d.y)
      const r = d.w / 2 + t * (wall.radius - 0.025 - d.w / 2)
      assert.ok(
        Math.hypot(p.getY(k) - y, p.getZ(k) - d.z * (1 - t)) >= r,
        'control fitting protrudes into mess',
      )
    }
  }
})
