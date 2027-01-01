import assert from 'node:assert/strict'
import test from 'node:test'
import { clear } from './clearance.mjs'
import { Raycaster, Vector3 } from 'three'
import { boat, section } from '../src/config/dimensions.ts'
import { bridgeLink, pressureSection } from '../src/interior/layout.ts'
import { createSubmarine } from '../src/submarine/model.ts'
import { Parts } from '../src/submarine/parts.ts'
import { scopes, tower } from '../src/submarine/tower.ts'

const model = createSubmarine()
model.updateMatrixWorld()
const { platform } = boat.bridge
const { rungCount, rungX, hatch } = boat.access
const deck = section(rungX)[3]

function firstHit(object, origin, direction) {
  return new Raycaster(new Vector3(...origin), new Vector3(...direction)).intersectObject(object)[0]
    ?.point
}

for (const [side, s] of [
  ['port', -1],
  ['starboard', 1],
]) {
  test(side + ' steps have foot room and end one rise below the landing', () => {
    const rise = (platform - deck) / (rungCount + 1)
    assert.ok(rise >= 0.28 && rise <= 0.34)
    for (let n = 1; n <= rungCount; n++) {
      const y = deck + rise * n
      for (const dx of [-0.15, 0, 0.15]) {
        const hit = firstHit(model, [rungX + dx, y, s * 1.48], [0, 0, -s])
        assert.ok(hit && Math.abs(hit.z) > 0.91 && Math.abs(hit.z) < 1, 'missing rung ' + n)
      }
      clear(model, 'toe space ' + n, [0.31, y - 0.06, 0.81 * s], [0.61, y + 0.07, 0.89 * s])
    }
    for (const h of [0.35, 1.05]) {
      const grab = firstHit(model, [0.84, platform + h, s * 1.45], [0, 0, -s])
      assert.ok(grab && Math.abs(Math.abs(grab.z) - 0.95) < 0.02, 'missing screen grab')
    }
    const rail = firstHit(model, [rungX, platform + 0.1, s * 1.04], [0, 1, 0])
    assert.ok(rail && rail.y > platform + 1.09 && rail.y < platform + 1.38)
  })

  test(side + ' deck, climb, crouched transfer and both upper routes are unobstructed', () => {
    const check = (label, x0, x1, y0, y1, z0, z1) =>
      clear(model, label, [x0, y0, s * z0], [x1, y1, s * z1])
    // Side-on squeeze between the flared casing and the rail. Phase 4
    // still needs an articulated body and reach check here.
    check('beside fairwater', 0.7, 5, 1.32, 2.96, 1.26, 1.54)
    check('beside deck gun', 6.5, 9.05, 1.27, 3.02, 0.97, 1.43)
    check('approach from aft', -2.4, 0.7, 1.23, 2.84, 0.99, 1.39)
    check('climb', 0.22, 0.7, 1.23, 4.12, 1.02, 1.5)
    check('under top rail', 0.22, 0.7, 3.095, 4.15, 0.23, 1.5)
    check('landing', -0.4, 0.82, 3.1, 4.9, 0.19, 0.63)
    check('rear platform', -1.15, 0, 3.1, 4.9, 0.34, 0.78)
    check('bridge', 0.65, 2.68, 3.1, 4.9, 0.415, 0.855)
    for (const [x, z, y] of [
      [0.46, 1.32, deck],
      [-1, 0.56, platform],
      [-0.05, 0.47, platform],
      [0.46, 0.42, platform],
      [0.75, 0.58, platform],
      [1.5, 0.6, platform],
      [2.51, 0.6, platform],
    ]) {
      const floor = firstHit(model, [x, y + 0.04, z * s], [0, -1, 0])
      assert.ok(floor && Math.abs(floor.y - y) < 0.015, 'missing footing at ' + x)
    }
  })
}

test('closed upper hatch covers a clear bore between scopes above the control room', () => {
  const { upper, lower, destination } = bridgeLink
  assert.equal(destination.id, 'control')
  assert.ok(
    destination.aft < lower.x - hatch.radius && destination.forward > lower.x + hatch.radius,
  )
  assert.ok(Math.abs(upper.y - lower.y - 2.63) < 1e-6)
  assert.equal(upper.x, lower.x)
  assert.equal(upper.z, lower.z)
  const crown = pressureSection(lower.x)
  assert.ok(Math.abs(lower.y - crown.centerY - crown.radius) < 1e-6)
  assert.ok(boat.scopes[1].x < upper.x && upper.x < boat.scopes[0].x)
  const parts = new Parts()
  tower(parts)
  scopes(parts)
  const open = parts.finish()
  const { x, y, z } = upper
  clear(open, 'hatch centre', [x - 0.2, y - 0.35, z - 0.2], [x + 0.2, y + 1.8, z + 0.2])
  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI) / 6
    const origin = [x + 0.29 * Math.cos(angle), y + 1.8, z + 0.29 * Math.sin(angle)]
    const lid = firstHit(model, origin, [0, -1, 0])
    assert.ok(lid && lid.y > y + 0.1 && lid.y < y + 0.2)
    assert.equal(firstHit(open, origin, [0, -1, 0]), undefined)
  }
})

test('open bridge hatch clears the assembled weather deck and backing down to the tower sole', () => {
  try {
    for (const lid of model.lids) lid.rotation.z = 1.52
    model.updateMatrixWorld()
    for (const dx of [-0.2, 0, 0.2])
      for (const dz of [-0.15, 0, 0.15]) {
        const ray = new Raycaster(
          new Vector3(hatch.x + dx, platform + 1, dz),
          new Vector3(0, -1, 0),
          0,
          platform + 1 - 0.62,
        )
        assert.equal(ray.intersectObject(model).length, 0, 'obstruction at ' + [dx, dz])
      }
  } finally {
    for (const lid of model.lids) lid.rotation.z = 0
    model.updateMatrixWorld()
  }
})
