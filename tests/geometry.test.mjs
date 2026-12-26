import assert from 'node:assert/strict'
import test from 'node:test'
import { Box3, Raycaster, Vector3 } from 'three'
import { boat, pressureAft, pressureForward, stations, section } from '../src/config/dimensions.ts'
import { compartments, pressureSection } from '../src/interior/layout.ts'
import { createSubmarine } from '../src/submarine/model.ts'
import { Parts } from '../src/submarine/parts.ts'
import { hull } from '../src/submarine/hull.ts'

const close = (actual, expected) =>
  assert.ok(Math.abs(actual - expected) < 1e-5, `${actual} expected ${expected}`)

test('assembled exterior including appendages respects all four design bounds', () => {
  const model = createSubmarine()
  const { min, max } = new Box3().setFromObject(model, true)
  close(min.x, -33.55)
  close(max.x, 33.55)
  close(max.x - min.x, 67.1)
  close(min.z, -3.1)
  close(max.z, 3.1)
  close(min.y, -4.74)
  for (const mesh of model.children) {
    for (const attribute of Object.values(mesh.geometry.attributes))
      assert.ok(attribute.array.every(Number.isFinite))
  }
})

test('the tapered casing and saddle shoulders follow the general arrangement', () => {
  for (const [x, w, d, y, k, r] of stations) {
    assert.ok(w >= r && r >= d && d >= 0 && y > k, `invalid station ${x}`)
    if (Math.abs(x) >= 17) close(w, r)
  }
  close(section(0)[1] - section(0)[5], 0.7)
  assert.ok(section(-31)[3] < section(0)[3] && section(0)[3] < section(31)[3])
  assert.ok(boat.bridge.aft < boat.bridge.basketX && boat.bridge.front < boat.deckGunX)
  for (const scope of boat.scopes)
    assert.ok(scope.x > boat.bridge.aft && scope.x < boat.bridge.front)
})

test('50.50 by 4.70 m pressure body closes at the ends and tapers outside control', () => {
  close(pressureAft, -25.9)
  close(pressureForward, 24.6)
  close(pressureForward - pressureAft, 50.5)
  for (const x of [pressureAft, pressureForward]) close(pressureSection(x).radius, 0)
  for (const x of [pressureAft - 0.01, pressureForward + 0.01, NaN])
    assert.equal(pressureSection(x), undefined)
  for (const x of [-1.9, 0, 5.7]) close(pressureSection(x).radius * 2, 4.7)
  for (const dir of [-1, 1]) {
    let previous = 2.35
    for (let x = 0; pressureSection(x); x += dir * 0.1) {
      const { radius } = pressureSection(x)
      assert.ok(radius <= previous + 1e-8 && radius >= 0)
      previous = radius
    }
    assert.ok(previous < 0.5)
  }
})

test('sampled pressure rings fit the actual triangulated outer body without saddle tanks', () => {
  const parts = new Parts()
  hull(parts)
  const body = parts.finish()
  const ray = new Raycaster()
  // Offset samples from mesh seams and include intermediate, non-station sections.
  for (let i = 0; i < 101; i++) {
    const x = pressureAft + (i + 0.5) * 0.5
    const { centerY, radius } = pressureSection(x)
    for (let j = 0; j < 32; j++) {
      const angle = ((j + 0.5) * 2 * Math.PI) / 32
      ray.set(new Vector3(x, centerY, 0), new Vector3(0, Math.cos(angle), Math.sin(angle)))
      const hit = ray.intersectObject(body)[0]
      assert.ok(
        hit && hit.distance >= radius,
        `ring at ${x}, direction ${j}, skin ${hit?.distance}, radius ${radius}`,
      )
    }
  }
})

test('planning zones run continuously aft to forward with the bridge over control', () => {
  assert.deepEqual(
    compartments.map((c) => c.id),
    [
      'aft-torpedo-and-motors',
      'diesels',
      'galley-and-aft-quarters',
      'control',
      'forward-quarters-and-radio',
      'forward-torpedoes',
    ],
  )
  let edge = pressureAft
  for (const zone of compartments) {
    close(zone.aft, edge)
    assert.ok(zone.forward > zone.aft)
    edge = zone.forward
    if (zone.id === 'control')
      for (const scope of boat.scopes) assert.ok(scope.x > zone.aft && scope.x < zone.forward)
  }
  close(edge, pressureForward)
})
