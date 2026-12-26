import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { deckRails } from './deckRails.ts'
import { deckGun } from './guns.ts'
import { aerials } from './rigging.ts'
import { section } from '../config/dimensions.ts'
import { bitts, covers, type Cover } from '../config/deckLayout.ts'
import { Parts, paint as p } from './parts.ts'
import { planking } from './planking.ts'

function pad(
  m: Parts,
  c: number,
  x: number,
  z: number,
  l: number,
  w: number,
  h: number,
  t: number,
  r = 0.009,
) {
  const shape = t < 0.022 ? new T.BoxGeometry(l, t, w) : new RoundedBoxGeometry(l, t, w, 1, r)
  const pos = shape.attributes.position
  for (let i = 0; i < pos.count; i++)
    pos.setY(i, pos.getY(i) + section(x + pos.getX(i))[3] + h - t / 2)
  m.add(c, shape, [x, 0, z])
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
  const h = kind === 'access' ? 0.041 : 0.02
  pad(m, p.hole, x, z, l, w, h - 0.009, h + 0.035)
  pad(m, p.rail, x, z, l - 0.014, w - 0.014, h, 0.019)
  if (slats) {
    const n = Math.max(2, Math.round((w - 0.068) / 0.1))
    const step = (w - 0.068) / n
    for (let j = 0; j < n; j++)
      pad(
        m,
        p.deck,
        x,
        z + (j + 0.5 - n / 2) * step,
        l - 0.078,
        step - 0.019,
        h + 0.009,
        0.016,
        0.003,
      )
    for (let a = 0.53; a < l - 0.11; a += 0.56)
      pad(m, p.rail, x - l / 2 + a, z, 0.042, w - 0.04, h + 0.012, 0.013)
  } else pad(m, p.steel, x, z, l - 0.063, w - 0.063, h + 0.003, 0.009)
  const opening =
    kind === 'loading' || kind === 'storage' || kind === 'access' || kind === 'line-box'
  const side = z < 0 ? -1 : 1
  if (opening) {
    for (const sign of [-1, 1]) {
      const a = x + sign * l * 0.317,
        b = z + side * (w * 0.5 - 0.016)
      pad(m, p.trim, a, b - side * 0.052, 0.108, 0.088, h + 0.016, 0.02)
      m.rod(p.rail, [a - 0.066, section(a)[3] + h, b], [a + 0.066, section(a)[3] + h, b], 0.021)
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
  if (w > 0.3) {
    const u = z - side * (w * 0.5 - 0.095)
    pad(m, p.trim, x, u, 0.139, 0.069, h + 0.012, 0.013)
    m.rod(p.steel, [x - 0.052, y + h + 0.014, u], [x + 0.052, y + h + 0.014, u], 0.009)
  }
}

export function moorings(m: Parts) {
  for (const { id, x, z } of bitts) {
    if (id !== 'stern') pad(m, p.trim, x, z, 0.78, 0.302, 0.015, 0.038)
    for (const off of [-0.219, 0.219]) {
      const a = x + off,
        y = section(a)[3]
      m.post(p.hole, a, y - 0.01, z, 0.033, 0.126, 0.126, 24)
      m.post(p.rail, a, y + 0.022, z, 0.024, 0.105, 0.102, 24)
      m.post(p.steel, a, y + 0.046, z, 0.01, 0.094, 0.094, 24)
      pad(m, p.steel, a + Math.sign(off) * 0.088, z, 0.103, 0.092, 0.054, 0.026)
    }
  }
  // Closed fairleads, a double return near the bow and smaller T cleats.
  for (const [x, z] of [
    [-31.5, 0],
    [31.63, 0],
    [29.16, -0.265],
    [29.16, 0.265],
  ]) {
    const y = section(x)[3]
    pad(m, p.trim, x, z, 0.193, 0.312, 0.033, 0.048)
    const path = new T.CatmullRomCurve3(
      [
        [-0.112, 0.014],
        [-0.099, 0.136],
        [0, 0.154],
        [0.099, 0.136],
        [0.112, 0.014],
      ].map(([u, v]) => new T.Vector3(x, y + v, z + u)),
    )
    m.add(p.rail, new T.TubeGeometry(path, 20, 0.035, 10))
  }
  for (const s of [-1, 1])
    for (const x of [-4.68, 8.25]) {
      const [, , w, y] = section(x),
        z = s * (w - 0.143)
      pad(m, p.trim, x, z, 0.246, 0.12, 0.021, 0.037)
      m.post(p.rail, x, y, z, 0.092, 0.037)
      m.rod(p.rail, [x - 0.128, y + 0.092, z], [x + 0.128, y + 0.092, z], 0.026)
    }
  // The plan separates the raised capstan from the forward windlass.
  const x = 21.79,
    z = -0.364,
    y = section(x)[3]
  pad(m, p.trim, x, z, 0.48, 0.48, 0.024, 0.045)
  m.add(
    p.rail,
    new T.LatheGeometry(
      [
        [0.22, 0],
        [0.221, 0.06],
        [0.164, 0.09],
        [0.12, 0.147],
        [0.12, 0.255],
        [0.164, 0.304],
        [0.2, 0.314],
        [0.2, 0.345],
        [0.179, 0.36],
        [0, 0.36],
      ].map((v) => new T.Vector2(...v)),
      32,
    ),
    [x, y, z],
  )
  for (const h of [0.051, 0.334]) m.ring(p.steel, [x, y + h, z], 0.206, 0.013)
  for (const d of [-1, 1]) m.post(p.trim, x + d * 0.095, y + 0.35, z, 0.058, 0.026)
  // The shallow crosswise windlass cover follows the forward chain lead.
  const a = 25.37,
    h = section(a)[3]
  pad(m, p.trim, a, 0, 0.771, 0.806, 0.026, 0.045)
  for (const d of [-1, 1]) {
    pad(m, p.rail, a, d * 0.292, 0.54, 0.084, 0.206, 0.19, 0.035)
    m.rod(p.steel, [a, h + 0.187, d * 0.34], [a, h + 0.187, d * 0.375], 0.097, 0.085, 20)
  }
  m.rod(p.trim, [a, h + 0.182, -0.26], [a, h + 0.182, 0.26], 0.165, 0.165, 28)
  for (const d of [-0.225, -0.064, 0.064, 0.225])
    m.rod(p.rail, [a, h + 0.182, d - 0.023], [a, h + 0.182, d + 0.023], 0.194, 0.194, 28)
}

export function deck(m: Parts) {
  planking(m)
  for (const lid of covers) closure(m, lid)
  moorings(m)
  deckGun(m)
  aerials(m)
  deckRails(m)
}
