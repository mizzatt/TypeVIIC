import test from 'node:test'
import assert from 'node:assert/strict'
import { Raycaster, Vector3 } from 'three'
import {
  designStations,
  pressureForward,
  section,
  stations,
  boat,
} from '../src/config/dimensions.ts'
import { bitts, covers, leads } from '../src/config/deckLayout.ts'
import { Parts, paint } from '../src/submarine/parts.ts'
import { casing } from '../src/submarine/casing.ts'
import { closure, moorings } from '../src/submarine/deck.ts'
import { planking } from '../src/submarine/planking.ts'
import { aerials } from '../src/submarine/rigging.ts'
import { clear } from './clearance.mjs'

function build(fn) {
  const parts = new Parts()
  fn(parts)
  return parts.finish()
}

const gear = build(moorings)
const deck = build((m) => {
  planking(m)
  moorings(m)
  for (const lid of covers) closure(m, lid)
})
function top(model, x, z) {
  return new Raycaster(new Vector3(x, 3, z), new Vector3(0, -1, 0)).intersectObject(model)[0]
}

test('windlass stays below the planks and the port head is housed', () => {
  clear(deck, 'forecastle', [20.5, 1.59, -1], [26.09, 2.5, 1])
  assert.equal(top(deck, 25.37, 0).object.material.color.getHex(), paint.deck)
  assert.equal(top(gear, 25.37, 0), undefined)
  assert.equal(bitts.find((b) => b.id === 'bow').z, -0.39)
  for (const [x, z] of [
    [21.79, -0.364],
    [24.64 - 0.219, -0.39],
    [24.64 + 0.219, -0.39],
    [-28.58 - 0.219, 0],
    [-28.58 + 0.219, 0],
  ]) {
    const height = top(deck, x, z).point.y - section(x)[3]
    assert.ok(height > 0.01 && height < 0.025)
  }
  assert.equal(top(gear, 30.54 + 0.219, 0), undefined)
})

test('four closed leads have a clear throat, a crown and a seated foot', () => {
  assert.equal(leads.length, 4)
  for (const { x, z, yaw } of leads) {
    const y = section(x)[3]
    const axis = new Vector3(Math.cos(yaw), 0, -Math.sin(yaw))
    const entry = new Vector3(x, y + 0.072, z).addScaledVector(axis, -0.14)
    assert.equal(new Raycaster(entry, axis, 0, 0.28).intersectObject(gear).length, 0)
    const crown = top(gear, x, z).point.y - y
    assert.ok(crown > 0.12 && crown < 0.17)
    const foot = new Raycaster(new Vector3(x, y + 0.072, z), new Vector3(0, -1, 0)).intersectObject(
      gear,
    )[0]
    assert.ok(foot.point.y > y && foot.point.y < y + 0.05)
  }
  const rig = build(aerials)
  clear(rig, 'wire above forward lead', [31.45, 1.61, -0.17], [31.63, 1.79, 0.17])
  for (const s of [-1, 1]) assert.ok(top(rig, -25.05, s * 0.51).point.y > 1.7)
  clear(rig, 'stern working area', [-32, 0.81, -1], [-27, 2, 1])
})

test('after timber tongue and closed lids preserve individual plank lanes', () => {
  const at = (x, z) => top(deck, x, z).object.material.color.getHex()
  for (const s of [-1, 1]) {
    assert.equal(at(-26, s * 0.3), paint.deck)
    assert.equal(at(-26, s * 0.7), paint.tread)
    assert.equal(at(-24.3, s * 0.7), paint.deck)
  }
  for (const [x, z] of [
    [15.16, 0.2],
    [-21.8, 0],
  ]) {
    assert.equal(at(x, z), paint.deck)
    assert.equal(at(x, z + 0.05), paint.black)
    assert.equal(at(x, z + 0.1), paint.deck)
  }
})

test('bow fairing retains the controls and stays inside each pair of ordinates', () => {
  for (const [i, a] of designStations.entries()) {
    assert.ok(stations.includes(a))
    const b = designStations[i + 1]
    if (!b || a[0] < pressureForward) continue
    const samples = stations.filter(([x]) => x >= a[0] && x <= b[0])
    assert.ok(samples.length >= 3)
    for (const [k, row] of samples.entries()) {
      if (k) assert.ok(row[0] > samples[k - 1][0] && row[0] - samples[k - 1][0] <= 0.320001)
      row.forEach((n, j) => assert.ok(n >= Math.min(a[j], b[j]) && n <= Math.max(a[j], b[j])))
    }
  }
})

test('starboard cheek returns inside the casing around a single stowed shank', () => {
  const model = build(casing)
  const hit = (x, down) =>
    new Raycaster(
      new Vector3(x, section(x)[3] - down, 2),
      new Vector3(0, 0, -1),
      0,
      2,
    ).intersectObject(model)[0]
  const x = boat.anchorX
  for (const a of [x - 0.19, x + 0.19]) {
    const cheek = hit(a, 0.38)
    assert.equal(cheek.object.material.color.getHex(), paint.casing)
    const inset = section(a)[2] - cheek.point.z
    assert.ok(inset > 0.01 && inset < 0.065)
  }
  assert.equal(hit(x, 0.4).object.material.color.getHex(), paint.black)
  const projection = hit(x, 0.89).point.z - section(x)[2]
  assert.ok(projection > 0.1 && projection < 0.21)
})
