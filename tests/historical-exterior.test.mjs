import test from 'node:test'
import assert from 'node:assert/strict'
import { Box3, Raycaster, Vector3 } from 'three'
import { boat, section } from '../src/config/dimensions.ts'
import { Parts, paint } from '../src/submarine/parts.ts'
import { tower } from '../src/submarine/tower.ts'
import { sprayDeflector } from '../src/submarine/fairwater.ts'
import { platformRail } from '../src/submarine/access.ts'
import { deckRails } from '../src/submarine/deckRails.ts'
import { casing } from '../src/submarine/casing.ts'
import { clear } from './clearance.mjs'

function built(builder) {
  const batch = new Parts()
  builder(batch)
  return batch.finish()
}
const upper = built(tower)
const rails = built(deckRails)
const at = (model, origin, dir) =>
  new Raycaster(new Vector3(...origin), new Vector3(...dir)).intersectObject(model)[0]
const bounds = (obj) => new Box3().setFromObject(obj, true)
const colour = (mesh) => mesh.material.color.getHex()

test('timber walking surface stops inside steel, with separate lower and upper projections', () => {
  const wood = upper.children.find((mesh) => colour(mesh) === paint.deck)
  // Read only the indexed faces. Bounds also include unused vertices
  // from the plate extrusion which are rendered in another batch.
  const deck = new Box3()
  const v = new Vector3()
  for (const i of wood.geometry.index.array) deck.expandByPoint(wood.getVertexPosition(i, v))
  assert.ok(deck.max.x < boat.bridge.front - 0.03)
  assert.ok(Math.abs(deck.min.y - boat.bridge.platform) < 1e-6)
  const lip = built(sprayDeflector)
  assert.ok(lip.children.every((mesh) => colour(mesh) === paint.bridge))
  const box = bounds(lip)
  assert.ok(box.min.x > 0.9 && box.max.x > 4.76 && box.max.x < 4.81)
  assert.ok(box.min.y > 2.8 && box.max.y < 3.12)
  for (const s of [-1, 1]) {
    const side = (y) => at(upper, [2.25, y, s * 2], [0, 0, -s])
    const wall = Math.abs(side(3.66).point.z)
    assert.ok(Math.abs(side(3.096).point.z) > wall + 0.08)
    assert.ok(Math.abs(side(4.6).point.z) > wall + 0.07)
    assert.equal(colour(side(3.06).object), paint.bridge)
  }
})

test('compass cover runs continuously from the fairwater down to the deck', () => {
  let prev = Infinity
  for (let x = 4.56; x < 5.63; x += 0.025) {
    const h = at(upper, [x, 2.65, 0], [0, -1, 0]).point.y - section(x)[3]
    assert.ok(h > 0 && h < prev && h < 0.9)
    prev = h
  }
  assert.ok(prev < 0.27)
  assert.equal(at(upper, [5.8, 2.65, 0], [0, -1, 0]), undefined)
})

test('central stays, two wire heights, two low bars and asymmetric forward terminations', () => {
  const box = bounds(rails)
  assert.ok(box.min.x > -5.25 && box.min.x < -5.1 && box.max.x < 10.73)
  clear(rails, 'no solid rail or post between the two stays', [-3, 1.23, -2], [3.5, 1.54, 2])
  for (const s of [-1, 1]) {
    const near = (x, h) => at(rails, [x, section(x)[3] + h, 2 * s], [0, 0, -s])
    for (const h of [0.265, 0.53]) assert.ok(near(6, h))
    // A vertical ray through the actual sagged wire pair.
    const hits = new Raycaster(new Vector3(0, 3, 1.52 * s), new Vector3(0, -1, 0))
    const heights = []
    for (let i = 0; i <= 100; i++) {
      hits.ray.origin.z = s * (1.52 + i * 0.001)
      for (const { point } of hits.intersectObject(rails)) heights.push(point.y)
    }
    assert.ok(Math.min(...heights) > 1.64 && Math.min(...heights) < 1.73)
    assert.ok(Math.max(...heights) > 2.14 && Math.max(...heights) < 2.23)
  }
  clear(rails, 'short port end', [9.85, 1, -2], [11, 2.4, -1])
  assert.ok(at(rails, [10, 2.6, section(10)[2] - 0.059], [0, -1, 0]))
})

test('three distinct timber seats rest on each side of the basket, clear of the landing', () => {
  const seats = built(platformRail).children.find((mesh) => colour(mesh) === paint.plank)
  const y = boat.bridge.platform + boat.access.railHeight / 2
  for (const s of [-1, 1]) {
    let count = 0,
      previous = false
    for (let i = 0; i < 240; i++) {
      const a = 0.8 + i * 0.01
      const x = boat.bridge.basketX + 1.28 * Math.cos(a),
        z = s * 1.28 * Math.sin(a)
      const hit = at(seats, [x, y + 0.25, z], [0, -1, 0])
      if (hit && !previous) count++
      if (hit) assert.ok(hit.point.y > y && hit.point.y < y + 0.065)
      previous = !!hit
    }
    assert.equal(count, 3)
  }
})

test('ten small vents on each side of the gun station above the main drainage strip', () => {
  const openings = built(casing).children.find((mesh) => colour(mesh) === paint.hole)
  const pos = openings.geometry.attributes.position
  for (const s of [-1, 1]) {
    const xs = []
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      if (x > 6.8 && x < 8.6 && s * pos.getZ(i) > 1.4 && section(x)[3] - pos.getY(i) < 0.24)
        xs.push(x)
    }
    // Count disjoint projected vent silhouettes, not cylinder vertices.
    xs.sort((a, b) => a - b)
    assert.equal(xs.filter((x, i) => i === 0 || x - xs[i - 1] > 0.024).length, 10)
  }
})
