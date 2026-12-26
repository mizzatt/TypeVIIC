import * as T from 'three'
import { boat } from '../config/dimensions'
import { Parts, paint as p, type Point } from './parts'

export function tower(m: Parts) {
  const { top, platform, beam, length } = boat.bridge
  const shell = (
    x: number,
    y: number,
    h: number,
    l: number,
    w: number,
    c: number,
    taper = 1,
    open = false,
  ) =>
    m.add(c, new T.CylinderGeometry(taper, 1, h, 44, 1, open).scale(l / 2, 1, w / 2), [
      x,
      y + h / 2,
      0,
    ])
  shell(-0.36, 1.58, platform - 1.58, length, beam, p.bridge, 0.92)
  shell(-0.43, 1.6, 0.19, length + 0.32, beam + 0.22, p.steel, 0.94)
  shell(-0.22, platform - 0.14, 0.16, 5.9, beam, p.steel)
  shell(0.45, platform, top - platform, 4.29, 1.91, p.bridge, 1.03, true)
  shell(0.45, top - 0.21, 0.11, 4.53, 2.11, p.steel, 1, true)
  shell(0.45, top, 0.09, 4.51, 2.11, p.trim, 1, true)
  shell(0.45, top - 0.045, 0.085, 4.52, 2.12, p.plank, 1, true)
  shell(0.45, platform, 0.05, 4.28, 1.9, p.black)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = 0.56 + i * 0.37
      const z = s * 0.978 * Math.sqrt(1 - ((x - 0.45) / 2.2) ** 2)
      m.box(p.hole, [x, top - 0.49, z], [0.216, 0.115, 0.044], s * (x - 0.45) * 0.27)
    }
    for (let i = 0; i < 8; i++)
      m.rod(p.trim, [-1.59, 1.98 + i * 0.296, s * 0.98], [-1.17, 1.98 + i * 0.296, s * 1.03], 0.026)
    for (const x of [-1.61, -1.16]) m.post(p.rail, x, 1.84, s * 1.01, 2.63, 0.028)
    for (let i = 0; i < 7; i++)
      m.box(
        p.trim,
        [0.31 + i * 0.146, 3.91, s * 0.94 - i * s * 0.022],
        [0.066, 0.22, 0.056],
        s * 0.16,
      )
    m.rod(p.rail, [-1.5, 3.5, s * 1.031], [1.34, 3.5, s * 0.94], 0.034)
    m.box(p.steel, [-0.68, 4.86, s * 1.01], [0.51, 0.45, 0.23])
    m.box(p.hole, [-0.68, 4.9, s * 1.13], [0.33, 0.18, 0.024])
    m.post(p.rail, -1.27, platform, s * 0.66, 1.62, 0.046)
  }
  // Aft gun platform and open safety rail
  m.post(p.steel, -3, platform - 0.22, 0, 0.22, 1.22, 1.37, 36)
  m.post(p.deck, -3, platform, 0, 0.04, 1.33, 1.33, 36)
  for (let i = 0; i <= 16; i++) {
    const point = (j: number, h: number): Point => {
      const a = 0.73 + (j * (2 * Math.PI - 1.46)) / 16
      return [-3 + 1.35 * Math.cos(a), platform + h, 1.35 * Math.sin(a)]
    }
    m.rod(p.rail, point(i, 0), point(i, 1.03), 0.027)
    if (i) for (const h of [0.48, 1.03]) m.rod(p.rail, point(i - 1, h), point(i, h), 0.029)
  }
  m.post(p.rail, -3, platform, 0, 0.98, 0.24, 0.09)
  m.box(p.trim, [-3, 5.4, 0], [0.84, 0.25, 0.23])
  m.rod(p.black, [-3.33, 5.4, 0], [-4.73, 5.95, 0], 0.073, 0.043)
  m.box(p.black, [-3.19, 5.57, 0.13], [0.29, 0.34, 0.12])
}

export function scopes(m: Parts) {
  for (const { x, top } of boat.scopes) {
    m.post(p.steel, x, 4.32, 0, 1.83, 0.36, 0.26)
    m.post(p.rail, x, 6.15, 0, 0.98, 0.216, 0.145)
    m.post(p.silver, x, 7.13, 0, top - 7.13, 0.106, 0.077)
    m.post(p.black, x, top - 0.19, 0, 0.23, 0.107)
    m.box(p.rail, [x + 0.071, top - 0.055, 0], [0.171, 0.156, 0.131])
    for (const y of [5.94, 6.22, 7.12]) m.ring(p.trim, [x, y, 0], y > 7 ? 0.15 : 0.25, 0.032)
  }
  m.post(p.trim, -1.04, 4.44, 0.51, 2.11, 0.064)
  m.add(p.rail, new T.TorusGeometry(0.33, 0.037, 8, 26), [-1.04, 6.83, 0.51])
  m.post(p.rail, 1.78, 4.39, -0.24, 1.95, 0.104)
}
