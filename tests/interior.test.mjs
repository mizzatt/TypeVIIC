import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Vector3 } from 'three'
import { Movement } from '../src/player/Movement.ts'
import { FirstPerson } from '../src/camera/FirstPerson.ts'
import { createInterior } from '../src/interior/model.ts'
import { openings, pressureSection, floor, walkingFloor } from '../src/interior/layout.ts'
import { DiveController } from '../src/simulation/DiveController.ts'
import {
  instruments,
  pressureAft,
  pressureForward,
  towerRadii,
  passage,
  boat,
} from '../src/config/dimensions.ts'

const interior = createInterior()
const visit = () => new Movement(interior.blocks)
const walk = (w, dx, dz = 0) => {
  const n = Math.ceil(Math.hypot(dx, dz) * 40)
  for (let i = 0; i < n; i++)
    w.update(Math.sign(dx), Math.sign(dz), 1 / (40 * (w.crouched ? 0.91 : 1.64)))
}
function use(w, label) {
  const a = w.action(true)
  assert.ok(a?.label.includes(label), a?.label + ' at ' + JSON.stringify(w.pose))
  a.use()
  for (let i = 0; i < 51; i++) w.update(0, 0, 0.05)
  assert.ok(w.collision.clear(w.pose, w.crouched))
}
test('five divisions, two circular throats with ONI clear dimensions', () => {
  assert.deepEqual(
    openings.map((d) => d.frame),
    [16.5, 29, 39, 50.5, 63],
  )
  for (const d of openings) {
    assert.equal(d.w, d.round ? 0.80645 : 0.549275)
    assert.ok(Math.abs(d.h - (d.round ? 0.80645 : 1.4478)) < 1e-6)
  }
})
test('closed leaves, mid-swing and round coamings block passage until crouched', () => {
  const w = visit()
  walk(w, 8)
  assert.ok(w.pose.x < 5.43)
  w.action(true).use()
  w.update(1, 0, 0.14)
  assert.ok(w.collision.angles[3] < 0 && w.collision.angles[3] > -1.56)
  w.update(0, 0, 0.5)
  walk(w, 1)
  assert.ok(w.pose.x < 5.43)
  w.toggleCrouch()
  walk(w, 0.27)
  w.toggleCrouch()
  assert.ok(w.crouched)
  assert.equal(w.action(true), undefined)
  walk(w, 1.42)
  w.toggleCrouch()
  w.yaw = Math.PI
  w.toggleCrouch()
  use(w, 'Close')
  walk(w, 3)
  assert.ok(w.pose.x > 5.43)
})
test('walk from the control room to each end and return through all five doors', () => {
  for (const dir of [-1, 1]) {
    const w = visit()
    w.toggleCrouch()
    w.yaw = dir < 0 ? Math.PI : 0
    for (const label of dir < 0 ? ['round hatch', 'door', 'door'] : ['round hatch', 'door']) {
      walk(w, 14)
      use(w, 'Open ' + label)
    }
    walk(w, 12)
    assert.ok(dir < 0 ? w.pose.x < -21.6 : w.pose.x > 20.6)
    walk(w, -26)
    assert.equal(w.room, 'Control room')
  }
})
test('bounded movement, equipment and pressure headroom survive long steps', () => {
  const w = visit(),
    p = w.pose
  w.collision.move(p, 0, -6, false)
  assert.ok(p.z > -1.4)
  assert.ok(!w.collision.clear({ x: -11, z: 1, level: 'hull' }, true))
  assert.ok(!w.collision.clear({ x: 2.51, z: 0, level: 'tower' }, false))
  assert.ok(!w.collision.clear({ x: 7.7, z: 0, level: 'deck' }, false))
  for (const level of ['tower', 'deck', 'hull', 'bridge'])
    assert.ok(!w.collision.clear({ x: 0, z: 3, level }, true))
})
for (const s of [-1, 1])
  test('deck, rear platform and both hatch transfers on side ' + s, () => {
    const w = visit()
    if (s > 0) walk(w, 0, 1.32)
    walk(w, 2.575)
    use(w, 'Climb to conning')
    assert.equal(w.pose.level, 'tower')
    assert.ok(w.action(false).label.includes('Descend'))
    use(w, 'Climb to bridge')
    assert.equal(w.action(false), undefined)
    walk(w, -3.48)
    assert.equal(w.room, 'Rear platform')
    walk(w, 1.42)
    use(w, 'Descend to deck')
    const landing = w.pose.x
    walk(w, 9)
    assert.ok(w.pose.x > 9)
    walk(w, landing - w.pose.x)
    assert.equal(w.pose.level, 'deck')
    w.action(true).use()
    for (let i = 0; i < 51; i++) {
      w.update(0, 0, 0.05)
      if (Math.abs(w.eye.z) > 0.65 && Math.abs(w.eye.z) < 1.06) assert.ok(w.eye.y < 4.11)
    }
    assert.equal(w.pose.level, 'bridge')
    walk(w, 0, 0.193 * s)
    walk(w, 2)
    if (w.pose.x < 2.13) {
      walk(w, 0, 0.19 * s)
      walk(w, 0.42)
    }
    use(w, 'Descend to conning')
    w.pitch = -0.73
    use(w, 'Descend to control')
    assert.equal(w.room, 'Control room')
    assert.ok(Math.abs(w.eye.y - floor(2.51) - 1.562) < 0.001)
  })
test('local eye, optics and return pose track a single moving boat across depth changes', () => {
  const sim = new DiveController(),
    boat = new Group(),
    cam = new FirstPerson(),
    w = visit()
  const follow = () => {
    boat.position.set(sim.x, sim.y, 0)
    boat.rotation.set(sim.roll, 0, sim.pitch, 'ZXY')
    cam.follow(w, boat, sim)
    return boat.worldToLocal(cam.view.position.clone())
  }
  for (const id of ['search', 'attack']) {
    if (id === 'search') walk(w, 3.9)
    else {
      walk(w, -1.35)
      use(w, 'Climb to conning')
      walk(w, -0.63)
    }
    const saved = w.eye.clone()
    sim.selectScope(id)
    sim.request('Periscope')
    sim.update(36)
    w.action(false, id).use()
    const scope = instruments[id]
    assert.ok(
      follow().distanceTo(new Vector3(scope.x + scope.glassX, scope.top - scope.windowDrop, 0)) <
        1e-7,
    )
    w.action(false, id).use()
    for (const mode of ['Deep', 'Submerged', 'Surface']) {
      sim.request(mode)
      for (let i = 0; i < 32; i++) {
        sim.update(1)
        assert.ok(follow().distanceTo(saved) < 1e-6)
        assert.equal(cam.view.layers.mask, 2)
      }
    }
  }
})
test('interior batches use the cabin layer and fit the pressure envelope below the crown', () => {
  interior.group.updateMatrixWorld()
  const point = new Vector3()
  interior.group.traverse((o) => {
    if (!o.isMesh) return
    assert.equal(o.layers.mask, 2)
    assert.equal(o.material.fog, false)
    const ps = o.geometry.attributes.position
    for (let i = 0; i < ps.count; i++) {
      const { x, y, z } = point.fromBufferAttribute(ps, i).applyMatrix4(o.matrixWorld)
      assert.ok(Number.isFinite(x + y + z))
      if (y > 0.55 || (y > 0.42 && x >= 0.58 && x <= 3.53)) {
        assert.ok(x >= towerRadii.forward - towerRadii.length && x <= towerRadii.forward)
        assert.ok(y < 3.2 && Math.abs(z) <= towerRadii.beam / 2)
        continue
      }
      assert.ok(x > pressureAft - 0.001 && x < pressureForward + 0.001)
      const ref = pressureSection(Math.min(pressureForward, Math.max(pressureAft, x)))
      assert.ok(
        Math.hypot(y - ref.centerY, z) <= ref.radius + 0.002,
        'outside at ' + point.toArray(),
      )
    }
  })
})

test('visitor stature stays separate from eye height and seated equipment blocks the floor', async () => {
  const { firstPerson: size } = await import('../src/config/settings.ts')
  assert.equal(size.standingHeight, 1.7272)
  assert.ok(size.standingEye < size.standingHeight && size.crouchedEye < size.crouchedHeight)
  const w = visit()
  for (const [x, z] of [
    [6.7, 0.772],
    [8.05, 0.772],
    [-19.635, -0.981],
    [-6.94, -0.7],
    [3, -1.33],
  ]) {
    assert.equal(w.collision.clear({ x, z, level: 'hull' }, true), false)
  }
  for (const x of [-18, -11, -4, 7, 11.7, 17]) {
    assert.ok(w.collision.clear({ x, z: 0, level: 'hull' }, false))
  }
})

test('light state is local, reversible and distinct in the enclosed tower', () => {
  const eye = new Vector3(2.1, -0.4, -0.61)
  function sample(y) {
    eye.y = y
    interior.illuminate(eye)
    const lamps = interior.group.children.filter((o) => o.isPointLight)
    return lamps.reduce((nearest, lamp) =>
      lamp.position.distanceTo(eye) < nearest.position.distanceTo(eye) ? lamp : nearest,
    ).intensity
  }
  const full = sample(-0.4)
  interior.toggleLight(eye)
  const dim = sample(-0.4)
  assert.ok(full > dim && dim > 0)
  assert.ok(sample(2.15) > dim)
  assert.equal(sample(-0.4), dim)
  interior.toggleLight(eye)
  assert.equal(sample(-0.4), full)
})

test('opening a bulkhead reveals the next room and closing it hides the furnishings', () => {
  function triangles() {
    interior.illuminate(new Vector3(1, -0.45, 0.7))
    let count = 0
    interior.group.traverseVisible((o) => {
      if (o.isMesh) count += o.geometry.index.count / 3
    })
    return count
  }
  const initial = triangles()
  interior.doors[3].rotation.y = -0.1
  const through = triangles()
  assert.ok(through > initial)
  interior.doors[4].rotation.y = -1.57
  assert.ok(triangles() > through)
  interior.doors[3].rotation.y = 0
  assert.equal(triangles(), initial)
  interior.doors[4].rotation.y = 0
})

test('standing visitor stoops under the forward lamp guards and can still crouch', () => {
  const w = visit()
  const settle = () => {
    for (let i = 0; i < 20; i++) w.update(0, 0, 0.05)
    return w.eye.y - walkingFloor(w.pose.x)
  }
  const normal = settle()
  w.pose.x = 19.24
  w.pose.z = 0
  const lowered = settle()
  assert.equal(walkingFloor(19.24), -1.842)
  assert.ok(lowered < normal - 0.1)
  assert.ok(w.eye.y < -0.54 && w.eye.y > -0.69)
  w.toggleCrouch()
  assert.ok(settle() < lowered)
  w.toggleCrouch()
  w.pose.x = 12
  assert.ok(Math.abs(settle() - normal) < 0.001)
})

test('registered flats terminate at the divisions with no inherited ramps', async () => {
  const { frames, towerRadii } = await import('../src/config/dimensions.ts')
  assert.deepEqual(
    openings.map((d) => d.frame),
    [16.5, 29, 39, 50.5, 63],
  )
  assert.deepEqual(
    openings.map((d) => d.x),
    [-15.1, -7.75, -1.65, 5.4, 13.2],
  )
  const levels = [-2.29, -2.25, -1.96, -1.96, -1.89, -2.22]
  openings.forEach((d, i) => {
    for (const delta of [0.001, 0.4, 1.3]) {
      assert.equal(floor(d.x - delta), levels[i])
      assert.equal(floor(d.x + delta), levels[i + 1])
    }
    assert.ok(d.y - d.h / 2 > Math.max(levels[i], levels[i + 1]))
  })
  assert.equal(frames.pitch, 0.5969)
  assert.ok(Math.abs(frames.depth - 0.19685) < 1e-9)
  assert.equal(towerRadii.nose, 0.575)
  assert.equal(towerRadii.side, 2.26)
  for (const [x, d] of [
    [-21.4, 3.36],
    [-16.6, 4.02],
    [-10.75, 4.38],
    [-1.9, 4.7],
    [8.4, 4.49],
    [17.35, 3.76],
  ])
    assert.ok(Math.abs(pressureSection(x).radius * 2 - d) < 0.04)
})

test('each sealed bow rim clears the working flat, adjacent pair and visitor limit', async () => {
  const { Compartment, c } = await import('../src/interior/Compartment.ts')
  const { bowRoom } = await import('../src/interior/quarters.ts')
  const m = new Compartment()
  bowRoom(m)
  const rims = []
  m.batch().traverse((o) => {
    if (!o.isMesh || o.material.color.getHex() !== c.enamel) return
    const a = o.geometry.attributes.position
    for (let i = 0; i < a.count; i++)
      if (a.getX(i) > 21) rims.push([a.getX(i), a.getY(i), a.getZ(i)])
  })
  for (const z of [-0.49, 0.49])
    for (const y of [-1.775, -0.855]) {
      const group = rims.filter(
        ([, h, u]) => Math.sign(u) === Math.sign(z) && Math.abs(h - y) < 0.459,
      )
      assert.ok(group.length > 64)
      for (const [x, h, u] of group) {
        assert.ok(x > 20.735 + 0.143)
        assert.ok(h > floor(x) + 0.05 && Math.abs(u) > 0.11)
        assert.ok(Math.hypot(h - y, u - z) < 0.371)
      }
    }
})

test('the motor flat ends at the steel lip on each side of the visitor', async () => {
  const { Compartment, c } = await import('../src/interior/Compartment.ts')
  const { shell } = await import('../src/interior/structure.ts')
  const m = new Compartment()
  shell(m)
  const sides = new Set()
  m.batch().traverse((o) => {
    if (!o.isMesh || o.material.color.getHex() !== c.deck) return
    const p = o.geometry.attributes.position
    for (let i = 0; i < p.count; i++)
      if (p.getX(i) > -19 && p.getX(i) < -16.1) {
        const z = p.getZ(i)
        assert.ok(Math.abs(z) < 0.412)
        if (Math.abs(z) > 0.39) sides.add(Math.sign(z))
      }
  })
  assert.equal(sides.size, 2)
  const w = visit()
  for (const s of [-1, 1]) {
    assert.ok(!w.collision.clear({ level: 'hull', x: -17.18, z: s * 0.5 }, true))
    assert.ok(w.collision.clear({ level: 'hull', x: -17.18, z: s * 0.2 }, false))
  }
})

test('forward stowage has two full profiles above the trench and four below the plate', async () => {
  const { foreRoom: f } = await import('../src/config/dimensions.ts')
  const { Compartment, c } = await import('../src/interior/Compartment.ts')
  const { bowRoom } = await import('../src/interior/forward.ts')
  const room = new Compartment(),
    rounds = []
  const add = room.add.bind(room)
  room.add = (color, g, at) => {
    if (g.type === 'LatheGeometry' && (color === c.shell || color === c.iron))
      rounds.push({ color, g, at })
    add(color, g, at)
  }
  bowRoom(room)
  assert.equal(rounds.length, 6)
  assert.equal(rounds.filter((r) => r.color === c.shell).length, 2)
  for (const {
    g,
    at: [x, y, z],
    color,
  } of rounds) {
    g.computeBoundingBox()
    const box = g.boundingBox
    assert.ok(Math.abs(box.max.x - box.min.x - 6.96) < 0.002)
    assert.ok(x >= 13.5 && box.max.x <= 20.55)
    assert.ok(Math.abs(box.max.y - box.min.y - 0.532) < 0.002)
    const a = g.attributes.position
    for (let i = 0; i < a.count; i++) {
      const h = a.getY(i),
        u = Math.abs(a.getZ(i))
      const plate = f.trench + 0.24 * Math.min(1, Math.max(0, (u - 0.574) / 0.589))
      if (color === c.shell) assert.ok(h > plate && h < f.boards - 0.037 && u < f.front)
      else assert.ok(h < plate)
    }
    for (const other of rounds) {
      const [, v, w] = other.at
      if (v !== y || w !== z) assert.ok(Math.hypot(v - y, w - z) > 0.532)
    }
  }
})

test('visitor crosses both steps and the central boards in either posture', () => {
  for (const crouched of [true, false]) {
    const w = visit()
    w.crouched = crouched
    Object.assign(w.pose, { level: 'hull', x: 12.73, z: 0 })
    use(w, 'Open door')
    walk(w, 8.5)
    assert.ok(w.pose.x > 20.69 && w.pose.x <= 20.735)
    assert.equal(walkingFloor(20.46), -2.033)
    assert.equal(walkingFloor(13.38), -2.033)
    assert.equal(walkingFloor(20.7), floor(20.7))
    for (const z of [-0.23, 0.23])
      assert.ok(!w.collision.clear({ level: 'hull', x: 16, z }, crouched))
    walk(w, -8)
    assert.ok(w.pose.x < 12.85)
  }
})

test('room 5 keeps the registered taper, split bays and usable centre passage', async () => {
  const { accommodation: a } = await import('../src/config/dimensions.ts')
  const { location } = await import('../src/interior/layout.ts')
  assert.equal(a.throat, 5.4)
  assert.equal(a.end, 13.2)
  assert.ok(Math.abs(pressureSection(8.5).radius * 2 - 214 / 47.5) < 0.05)
  for (const [x, pixel] of [
    [a.captain, 1988],
    [a.listening, 2024],
    [a.ward, 2083],
    [a.opposite, 2093],
    [a.chiefs, 2184],
    [a.stores, 2274],
  ]) {
    assert.ok(Math.abs(1682 + x * 47.5 - pixel) < 3)
  }
  for (const [x, name] of [
    [6.5, 'Radio'],
    [7.91, 'Listening'],
    [9.49, 'Wardroom'],
    [11.34, 'Chiefs'],
    [12.738, 'Washroom'],
  ]) {
    assert.ok(location(x, 'hull').includes(name))
  }
  const w = visit()
  for (let x = 6.25; x < 12.75; x += 0.025) {
    assert.ok(w.collision.clear({ level: 'hull', x, z: 0 }, false), 'aisle at ' + x)
  }
  for (const [x, z] of [
    [7.56, -0.6],
    [8.13, -0.46],
    [9.45, -0.53],
    [12.76, -1.1],
    [12.76, 0.93],
    [7, 0.245],
    [8.44, 0.245],
  ]) {
    assert.ok(!w.collision.clear({ level: 'hull', x, z }, true), 'fitting at ' + x)
  }
})
test('forward accommodation has two single transoms and three pairs of berths', async () => {
  const { Compartment, c } = await import('../src/interior/Compartment.ts')
  const { forwardQuarters } = await import('../src/interior/accommodation.ts')
  const m = new Compartment()
  // The captain's curtain shares the ticking finish. Identify mattresses
  // by their geometry before the shared material batch loses those bounds.
  const pairs = new Set()
  const add = m.add.bind(m)
  let mattresses = 0
  m.add = (color, geometry, at) => {
    if (color === c.ticking && geometry.type === 'BoxGeometry') {
      const [x, y, z] = at
      assert.ok(geometry.parameters.width > 1.7)
      assert.ok(x > 8.65 && x < 12.47)
      pairs.add(
        [x < 10.57 ? 'ward' : 'chiefs', Math.sign(z), y < -1.21 ? 'lower' : 'upper'].join(' '),
      )
      mattresses++
    }
    add(color, geometry, at)
  }
  forwardQuarters(m)
  assert.equal(mattresses, 6)
  assert.equal(pairs.size, 6)
  const bunks = m.blocks.filter((b) => b.length > 1.72 && b.width > 0.57 && b.width < 0.61)
  assert.equal(bunks.length, 5)
  assert.equal(bunks.filter((b) => b.x < 10.57 && b.z < 0).length, 2)
})

test('interior gaze follows trim with partial horizon compensation in both directions', () => {
  const sim = new DiveController(),
    boat = new Group(),
    cam = new FirstPerson(),
    w = visit()
  w.pitch = 0
  const sample = () => {
    boat.rotation.set(sim.roll, 0, sim.pitch, 'ZXY')
    cam.follow(w, boat, sim)
    return cam.view
      .getWorldDirection(new Vector3())
      .applyQuaternion(boat.quaternion.clone().invert())
  }
  const initial = sample()
  for (const mode of ['Deep', 'Surface']) {
    sim.request(mode)
    const step = sim.duration / 4
    sim.update(step * 2)
    const sign = mode === 'Deep' ? 1 : -1
    const mid = sample()
    assert.ok(sign * mid.y > 0.05 && sign * mid.y < 0.16)
    assert.ok(sample().distanceTo(mid) < 1e-8)
    w.yaw = Math.PI
    assert.ok(sign * sample().y < -0.05)
    w.yaw = Math.PI / 2
    assert.ok(Math.abs(sample().y) < 1e-6)
    w.yaw = 0
    sim.update(step * 2 + 0.01)
    assert.ok(sample().distanceTo(initial) < 1e-7)
  }
})

test('control stations sit on the correct sides with both scope approaches clear', () => {
  const hull = interior.blocks.filter((b) => b.level === 'hull')
  const occupied = (x, z) =>
    hull.some((b) => Math.abs(x - b.x) < b.length / 2 && Math.abs(z - b.z) < b.width / 2)
  for (const [x, z] of [
    [-0.96, -1.38],
    [-0.29, -1.49],
    [2.7, -1.38],
    [4.55, -1.32],
    [3.39, 1.09],
    [4.28, 1.09],
    [0.75, 1.22],
  ])
    assert.ok(occupied(x, z))
  const visitor = visit()
  for (const [x, z] of [
    [-0.07, -0.66],
    [1.5, -0.66],
    [2.98, -0.62],
    [3.85, -0.66],
    [3.35, 0.23],
    [0.52, -0.18],
  ]) {
    assert.ok(visitor.collision.clear({ ...visitor.pose, x, z }, true))
  }
})

test('tower interior respects A.II arcs and the measured wall allowance', async () => {
  const { Compartment } = await import('../src/interior/Compartment.ts')
  const { enclosedTower } = await import('../src/interior/enclosedTower.ts')
  const { towerShell } = await import('../src/interior/structure.ts')
  const crown = boat.bridge.platform - towerRadii.roof
  assert.equal(towerRadii.length, 2.95)
  assert.equal(towerRadii.heightAboveHull, 2.63)
  assert.ok(Math.abs(crown - passage.towerFloor - 2.43) < 1e-6)
  // Independent offset radii. Allow 3 mm of embedment at the pads
  // where flat supports bed against the curved 32 mm plate.
  const cx = 2.955 - Math.sqrt(1.685 ** 2 - 1.38 ** 2)
  const m = new Compartment()
  let aft = Infinity,
    fore = -Infinity,
    beam = 0
  let equipment = false
  m.add = (_, g, at = [0, 0, 0]) => {
    g.translate(...at)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = Math.abs(p.getZ(i))
      if (!equipment) {
        aft = Math.min(aft, x)
        fore = Math.max(fore, x)
        beam = Math.max(beam, z)
        continue
      }
      const excess =
        x < cx
          ? Math.hypot(((x - cx) * 0.848) / (cx - 0.612), z) - 0.848
          : x < 2.955 + (0.543 * (2.955 - cx)) / 1.685
            ? Math.hypot(x - cx, z + 1.38) - 2.228
            : Math.hypot(x - 2.955, z) - 0.543
      assert.ok(excess < 0.003 && y >= passage.towerFloor - 0.001 && y <= crown + 0.003)
    }
  }
  towerShell(m)
  assert.ok(Math.abs(fore - aft - 2.886) < 0.002)
  assert.ok(Math.abs(beam - 0.848) < 0.001)
  equipment = true
  enclosedTower(m)
})

test('moving lower lid stays clear of the upper ladder and its rungs', () => {
  const lid = interior.lower
  const point = new Vector3()
  const { x } = boat.access.hatch
  try {
    for (let i = 0; i <= 36; i++) {
      lid.rotation.z = (-1.52 * i) / 36
      lid.updateMatrixWorld(true)
      lid.traverse((o) => {
        if (!o.isMesh) return
        const p = o.geometry.attributes.position
        for (let j = 0; j < p.count; j++) {
          point.fromBufferAttribute(p, j).applyMatrix4(o.matrixWorld)
          assert.ok(point.z < 0.378 - 0.023)
          if (i === 36) assert.ok(point.x > x + 0.18)
        }
      })
    }
  } finally {
    lid.rotation.z = 0
    lid.updateMatrixWorld(true)
  }
})

test('starboard ladder transfers round the stile and centre on both throats', () => {
  const w = visit()
  walk(w, 0, 1.32)
  walk(w, 2.575)
  for (const target of ['tower', 'bridge', 'tower', 'hull']) {
    if (target === 'hull') w.pitch = -0.73
    w.action(true).use()
    for (let i = 0; i < 100; i++) {
      w.update(0, 0, 0.025)
      const { x, y, z } = w.eye
      if (y < 2.45) {
        const rail = y < 0.55 ? 0.248 : 0.378
        if (Math.abs(z - rail) < 0.045) assert.ok(Math.abs(x - 2.51) > 0.222)
      }
      if (Math.abs(y - 0.62) < 0.08 || Math.abs(y - 3.08) < 0.08)
        assert.ok(Math.hypot(x - 2.51, z) < 0.1)
    }
    assert.equal(w.pose.level, target)
  }
})

test('both hatch views stay active until the cover closes in each direction', () => {
  const w = visit(),
    cam = new FirstPerson(),
    parent = new Group(),
    sim = new DiveController()
  walk(w, 2.575)
  use(w, 'Climb to conning')
  for (const [to, mask] of [
    ['bridge', 1],
    ['tower', 2],
  ]) {
    w.pitch = to === 'bridge' ? 1.26 : -1.3
    cam.follow(w, parent, sim)
    const last = cam.view.quaternion.clone()
    w.action(true).use()
    for (let i = 0; i < 100; i++) {
      w.update(0, 0, 0.025)
      cam.follow(w, parent, sim)
      assert.equal(cam.view.layers.mask, w.climb ? 3 : mask)
      assert.ok(last.angleTo(cam.view.quaternion) < 0.11)
      last.copy(cam.view.quaternion)
    }
    assert.equal(w.pose.level, to)
  }
})

test('default gaze passes through the upper bore on ascent and descent without mouse input', () => {
  const w = visit(),
    cam = new FirstPerson(),
    parent = new Group(),
    sim = new DiveController()
  walk(w, 2.575)
  use(w, 'Climb to conning')
  for (const sign of [1, -1]) {
    w.action(true).use()
    for (let i = 0; i < 100; i++) {
      w.update(0, 0, 0.025)
      cam.follow(w, parent, sim)
      if (i === 29) {
        const ray = cam.view.getWorldDirection(new Vector3())
        assert.ok(sign * ray.y > 0.95)
        const d = (boat.bridge.platform - w.eye.y) / ray.y
        assert.ok(d > 0)
        const hit = w.eye.clone().addScaledVector(ray, d)
        assert.ok(Math.hypot(hit.x - boat.access.hatch.x, hit.z) < boat.access.hatch.radius)
      }
    }
    assert.equal(w.pose.level, sign === 1 ? 'bridge' : 'tower')
  }
})
