import test from 'node:test'
import assert from 'node:assert/strict'
import { Raycaster, Vector3, Box3 } from 'three'
import { section, boat } from '../src/config/dimensions.ts'
import { covers, bitts } from '../src/config/deckLayout.ts'
import { Parts, paint } from '../src/submarine/parts.ts'
import { casing, apertures } from '../src/submarine/casing.ts'
import { moorings } from '../src/submarine/deck.ts'
import { planking } from '../src/submarine/planking.ts'
import { Waterline } from '../src/environment/Waterline.ts'
import { DiveController } from '../src/simulation/DiveController.ts'
import { hull } from '../src/submarine/hull.ts'
import { saddles } from '../src/submarine/saddles.ts'
import { stern } from '../src/submarine/stern.ts'
import { shaft } from '../src/submarine/propellers.ts'
import { readFileSync } from 'node:fs'

function build(fn) {
  const m = new Parts()
  fn(m)
  return m.finish()
}
const ray = (obj, p, d) =>
  new Raycaster(new Vector3(...p), new Vector3(...d)).intersectObject(obj)[0]
const down = (obj, x, z) => ray(obj, [x, section(x)[3] + 0.4, z], [0, -1, 0])

test('loft follows the independent plan and sheer samples within reconstruction tolerances', () => {
  const { readings } = JSON.parse(
    readFileSync(new URL('../docs/phase-37/outline.json', import.meta.url)),
  )
  for (const [x, y, k, w, d] of readings) {
    const [, beam, deck, roof, keel] = section(x)
    assert.ok(Math.abs(beam - w) < 0.1 && Math.abs(deck - d) < 0.085, 'breadth at ' + x)
    assert.ok(Math.abs(y - roof) < 0.16 && Math.abs(k - keel) < 0.26, 'elevation at ' + x)
  }
  assert.ok(Math.abs(boat.keelHalfWidth * 2 - 3.6 * 0.3048) < 0.002)
})
test('deck strips have real gaps with locally interrupted drainage and solid end plates', () => {
  const model = build(planking)
  for (const s of [-1, 1]) {
    const wood = (z) => down(model, -8.96, z * s)
    assert.ok(wood(0.0374) && !wood(0.0376) && !wood(0.0624) && wood(0.0626))
    assert.ok(down(model, -8.83, 0.05 * s) && !down(model, -8.82, 0.05 * s))
  }
  for (const x of [-31, 29])
    assert.equal(down(model, x, 0.05).object.material.color.getHex(), paint.tread)
})
test('closure identifiers, housed pairs and deck margins survive assembly', () => {
  const all = [...covers, ...bitts.map((b) => ({ ...b, width: 0.302, length: 0.78 }))]
  assert.equal(new Set(all.map((c) => c.id)).size, all.length)
  assert.equal(covers.filter((c) => c.kind === 'marker').length, 2)
  assert.equal(bitts.length, 6)
  for (const [i, c] of all.entries()) {
    for (const a of [-1, 1])
      assert.ok(Math.abs(c.z) + c.width / 2 < section(c.x + (a * c.length) / 2)[2] - 0.02, c.id)
    for (const d of all.slice(i + 1))
      assert.ok(
        Math.abs(d.x - c.x) >= (d.length + c.length) / 2 ||
          Math.abs(d.z - c.z) >= (d.width + c.width) / 2,
        c.id + ' crosses ' + d.id,
      )
  }
  const m = build(moorings)
  for (const { x, z } of bitts)
    for (const a of [-0.219, 0.219]) {
      const h = down(m, x + a, z).point.y - section(x + a)[3]
      assert.ok(h > 0.015 && h < 0.025)
    }
})
test('bow banks and interrupted channels have distinct returns and open centres on the steel skin', () => {
  const skin = build(casing).children.find((o) => o.material.color.getHex() === paint.casing)
  for (const s of [-1, 1]) {
    const holes = apertures(s)
    const group = (g) => holes.filter((a) => a.group === g)
    assert.equal(group('upper').length, s < 0 ? 21 : 25)
    assert.equal(group('lower').length, s < 0 ? 16 : 14)
    assert.equal(group('rising').length, 4)
    assert.equal(group('curve').length, 10)
    assert.equal(group('hawse').length, s > 0 ? 1 : 0)
    assert.equal(group('aft').length, 25)
    const last = group('channel').at(-1)
    assert.ok(Math.abs(last.x + last.w / 2 - (s < 0 ? 12.19 : 10.19)) < 0.02)
    const plate = (x, d) =>
      new Raycaster(
        new Vector3(x, section(x)[3] - d, s * 4),
        new Vector3(0, 0, -s),
        0,
        4,
      ).intersectObject(skin)[0]
    for (const { x, down, group } of holes) {
      assert.ok(!plate(x, down), group + ' centre at ' + x)
      assert.ok(plate(x, 0.028), 'missing upper strake at ' + x)
    }
  }
})
test('surface contact samples the saddle at water height, inside the maximum breadth', () => {
  const w = new Waterline()
  w.update(new DiveController(), 0.05)
  const model = build((m) => {
    hull(m)
    saddles(m)
  })
  for (const p of w.points.filter((v) => Math.abs(v.x) < 17)) {
    const width = ray(model, [p.x, 0, 4], [0, 0, -1]).point.z
    assert.ok(Math.abs(p.y - width) < 0.012 && p.y < 3.1, 'water contact at ' + p.x)
  }
  w.dispose()
})
test('stern foils, skeg and guards clear the swept blade discs', () => {
  const m = build(stern)
  const box = new Box3().setFromObject(m, true)
  assert.ok(box.min.y < -4.17 && box.min.y > -4.25)
  for (const s of [-1, 1]) {
    const { axis, center } = shaft(s)
    for (let j = 0; j < 48; j++) {
      const radial = new Vector3(0, 1, 0).applyAxisAngle(axis, (Math.PI * j) / 24)
      const start = center.clone().addScaledVector(radial, 0.82).addScaledVector(axis, -0.17)
      const hit = new Raycaster(start, axis, 0, 0.34).intersectObject(m)
      assert.equal(hit.length, 0, 'blade sweep at ' + j)
    }
  }
})
