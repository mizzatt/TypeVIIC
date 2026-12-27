import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { deckRails } from './deckRails.ts'
import { deckGun } from './guns.ts'
import { aerials } from './rigging.ts'
import { section } from '../config/dimensions.ts'
import { covers, type Cover } from '../config/deckLayout.ts'
import { Parts, paint as p } from './parts.ts'
import { bed, moorings } from './moorings.ts'
import { planking, timber } from './planking.ts'

export { moorings }

function pad(
  m: Parts,
  c: number,
  x: number,
  z: number,
  l: number,
  w: number,
  h: number,
  t: number,
) {
  const shape = t < 0.022 ? new T.BoxGeometry(l, t, w) : new RoundedBoxGeometry(l, t, w, 1, 0.009)
  bed(m, c, shape.translate(0, h - t / 2, 0), x, z)
}

export function closure(m: Parts, { kind, x, z, length: l, width: w }: Cover) {
  const y = section(x)[3]
  if (kind === 'marker') {
    const r = w / 2
    m.post(p.trim, x, y - 0.02, z, 0.042, r, r, 40)
    m.ring(p.steel, [x, y + 0.025, z], r - 0.023, 0.024)
    m.post(p.rail, x, y + 0.02, z, 0.044, r - 0.055, r - 0.088, 40)
    m.post(p.steel, x, y + 0.064, z, 0.051, 0.24, 0.17, 32)
    for (const u of [-0.16, 0.16]) pad(m, p.trim, x + u, z, 0.049, 0.41, 0.14, 0.061)
    pad(m, p.rail, x, z, 0.42, 0.06, 0.145, 0.046)
    return
  }
  const slats = ['loading', 'line-box', 'storage', 'access'].includes(kind)
  const h = slats ? 0.009 : 0.006
  pad(m, p.hole, x, z, l, w, h - 0.002, h + 0.035)
  pad(m, slats ? p.black : p.rail, x, z, l - 0.014, w - 0.014, h, 0.019)
  if (slats) {
    // Clip the same board lanes at the frame, including offset lids.
    const pitch = timber.plank + timber.slot
    const left = z - w / 2 + 0.024,
      right = z + w / 2 - 0.024
    for (let j = Math.floor(left / pitch); j <= Math.ceil(right / pitch); j++) {
      const a = Math.max(left, j * pitch - timber.plank / 2)
      const b = Math.min(right, j * pitch + timber.plank / 2)
      if (b - a > 0.012) pad(m, p.deck, x, (a + b) / 2, l - 0.078, b - a, h + 0.007, 0.016)
    }
    for (let a = 0.53; a < l - 0.11; a += 0.56)
      pad(m, p.rail, x - l / 2 + a, z, 0.037, w - 0.04, h + 0.009, 0.013)
  } else if (kind === 'machinery') {
    pad(m, p.tread, x, z, l - 0.063, w - 0.063, h + 0.003, 0.009)
  }
  const side = z < 0 ? -1 : 1
  if (slats) {
    for (const sign of [-1, 1]) {
      const a = x + sign * l * 0.317,
        b = z + side * (w * 0.5 - 0.016)
      pad(m, p.rail, a, b - side * 0.032, 0.084, 0.058, h + 0.01, 0.015)
      bed(
        m,
        p.trim,
        new T.CylinderGeometry(0.012, 0.012, 0.107, 10)
          .rotateZ(Math.PI / 2)
          .translate(0, h + 0.006, 0),
        a,
        b,
      )
    }
  }
  if (kind === 'machinery') {
    for (const side of [-1, 1]) {
      const n = Math.ceil(l / 0.12)
      for (let i = 0; i < n; i++) {
        const a = x + l * ((i + 0.5) / n - 0.5)
        m.post(p.trim, a, section(a)[3] + h, z + side * (w / 2 - 0.021), 0.006, 0.009, 0.008, 6)
      }
    }
  }
  if (slats) {
    // Place the recessed pull between the transverse straps.
    const pull = x - l / 2 + Math.min(l / 2, 0.29)
    const u = z - side * (w * 0.5 - 0.095)
    pad(m, p.hole, pull, u, 0.136, 0.062, h + 0.008, 0.013)
    pad(m, p.rail, pull, u, 0.119, 0.015, h + 0.011, 0.005)
  }
}

export function deck(m: Parts) {
  planking(m)
  for (const lid of covers) closure(m, lid)
  moorings(m)
  deckGun(m)
  aerials(m)
  deckRails(m)
}
