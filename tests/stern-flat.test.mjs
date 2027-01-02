import test from 'node:test'
import assert from 'node:assert/strict'
import { Compartment, c } from '../src/interior/Compartment.ts'
import { motors } from '../src/interior/machinery.ts'
import { sternDoor } from '../src/interior/sternFlat.ts'
import { pressureSection, floor } from '../src/interior/layout.ts'
import { aftHousing } from '../src/config/dimensions.ts'
import { Movement } from '../src/player/Movement.ts'

test('P33 closed face has a small central rim and a starboard hinge', () => {
  const room = new Compartment()
  const { x, y } = aftHousing
  let lid, rim, hinge
  room.add = (color, g, at = [0, 0, 0]) => {
    g.translate(...at)
    g.computeBoundingBox()
    const bounds = g.boundingBox
    if (g.type === 'LatheGeometry' && color === c.enamel) lid = bounds
    if (g.type === 'TubeGeometry' && color === c.black) rim = bounds
    if (color === c.nickel && bounds.max.y - bounds.min.y > 0.36) hinge = bounds
  }
  sternDoor(room)
  // Scaled from the elevation, with allowance for the width of the line.
  assert.ok(Math.abs(x - (-15.1 - (971 - 620) / 47.3)) < 0.1)
  assert.ok(Math.abs(y - floor(x) - 64 / 47.3) < 0.06)
  assert.ok(lid.min.z < -0.32 && lid.max.z > 0.32)
  assert.ok(hinge.min.z > 0.29 && hinge.max.z < 0.34)
  assert.ok(rim.min.x > lid.max.x && rim.max.z > 0.048 && rim.max.z < 0.065)
})

test('motor room equipment fits inside the shell and keeps the visitor route open', () => {
  const room = new Compartment()
  const samples = new Map()
  room.add = (color, g, at = [0, 0, 0]) => {
    g.translate(...at)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i)
      if (!samples.has(x)) samples.set(x, pressureSection(x))
      const section = samples.get(x)
      assert.ok(Math.hypot(y - section.centerY, z) < section.radius - 0.022)
      if (x >= -21.69 && y > floor(x) + 0.03 && y < floor(x) + 1.94) assert.ok(Math.abs(z) > 0.34)
    }
  }
  motors(room)
  const visitor = new Movement(room.blocks)
  for (const crouched of [false, true]) {
    for (let i = 0; i <= 120; i++) {
      assert.ok(visitor.collision.clear({ level: 'hull', x: -21.68 + i * 0.05, z: 0 }, crouched))
    }
    for (const side of [-1, 1]) {
      assert.ok(!visitor.collision.clear({ level: 'hull', x: -21.67, z: side * 0.48 }, crouched))
    }
  }
})
