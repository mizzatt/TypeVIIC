import * as T from 'three'
import { bitts, capstanSeat, leads } from '../config/deckLayout.ts'
import { section } from '../config/dimensions.ts'
import { Parts, paint as p } from './parts.ts'

// Local Y is height above the deck. Even the small after heads need
// to follow the sheer so that the rim doesn't float at one end.
export function bed(m: Parts, c: number, geometry: T.BufferGeometry, x: number, z: number) {
  const pos = geometry.attributes.position
  for (let i = 0; i < pos.count; i++) pos.setY(i, pos.getY(i) + section(x + pos.getX(i))[3])
  geometry.computeVertexNormals()
  m.add(c, geometry, [x, 0, z])
}

function plate(m: Parts, c: number, x: number, z: number, l: number, w: number, h: number) {
  bed(m, c, new T.BoxGeometry(l, h + 0.018, w).translate(0, (h - 0.018) / 2, 0), x, z)
}

export function housedBitts(m: Parts) {
  for (const { id, x, z } of bitts) {
    if (id !== 'stern') plate(m, p.trim, x, z, 0.78, 0.302, 0.006)
    for (const sign of [-1, 1]) {
      const a = x + sign * 0.219
      // A rounded tongue at the outer edge of each housed head.
      const shape = new T.Shape()
      shape.absarc(0, 0, 0.098, 0.52, 2 * Math.PI - 0.52, false)
      shape.bezierCurveTo(0.106, -0.023, 0.137, -0.041, 0.137, 0)
      shape.bezierCurveTo(
        0.137,
        0.041,
        0.106,
        0.023,
        0.098 * Math.cos(0.52),
        0.098 * Math.sin(0.52),
      )
      const head = new T.ExtrudeGeometry(shape, {
        depth: 0.006,
        bevelSegments: 2,
        bevelSize: 0.004,
        bevelThickness: 0.004,
        curveSegments: 8,
      })
      head
        .rotateX(-Math.PI / 2)
        .rotateY(sign === 1 ? 0 : Math.PI)
        .translate(0, 0.012, 0)
      bed(m, p.hole, new T.CylinderGeometry(0.113, 0.12, 0.023, 28).translate(0, -0.002, 0), a, z)
      bed(m, p.rail, head, a, z)
    }
  }
}

export function housedCapstan(m: Parts) {
  const { x, z } = capstanSeat
  // The manual's removable hand head is omitted. Only the low seat
  // and a closed circular top are inferred from the plan view.
  bed(m, p.trim, new T.CylinderGeometry(0.204, 0.224, 0.034, 48).translate(0, -0.009, 0), x, z)
  bed(m, p.hole, new T.CylinderGeometry(0.18, 0.18, 0.01, 48).translate(0, 0.005, 0), x, z)
  bed(m, p.rail, new T.CylinderGeometry(0.158, 0.172, 0.015, 48).translate(0, 0.012, 0), x, z)
}

function fairleads(m: Parts) {
  // Rounded cast throats with a bed across the bottom. Local X is
  // the lead direction. The two shoulder leads open slightly outboard.
  for (const { x, z, yaw } of leads) {
    const outline = new T.Shape()
    outline.moveTo(-0.138, 0)
    outline.bezierCurveTo(-0.136, 0.129, -0.107, 0.143, 0, 0.143)
    outline.bezierCurveTo(0.107, 0.143, 0.136, 0.129, 0.138, 0)
    outline.closePath()
    const bore = new T.Path()
    bore.absarc(0.053, 0.067, 0.036, -Math.PI / 2, Math.PI / 2)
    bore.absarc(-0.053, 0.067, 0.036, Math.PI / 2, Math.PI * 1.5)
    bore.closePath()
    outline.holes.push(bore)
    const eye = new T.ExtrudeGeometry(outline, {
      depth: 0.073,
      bevelSize: 0.009,
      bevelThickness: 0.014,
      bevelSegments: 3,
      curveSegments: 8,
    })
    eye.translate(0, 0.005, -0.0365).rotateY(yaw - Math.PI / 2)
    bed(m, p.rail, eye, x, z)
    bed(
      m,
      p.trim,
      new T.BoxGeometry(0.134, 0.035, 0.299).translate(0, -0.003, 0).rotateY(yaw),
      x,
      z,
    )
  }
}

function cleats(m: Parts) {
  for (const s of [-1, 1])
    for (const x of [-4.68, 8.25]) {
      const [, , w, y] = section(x),
        z = s * (w - 0.143)
      plate(m, p.trim, x, z, 0.22, 0.108, 0.012)
      m.post(p.rail, x, y, z, 0.08, 0.042, 0.027)
      m.rod(p.rail, [x - 0.114, y + 0.08, z], [x + 0.114, y + 0.08, z], 0.021)
    }
}

export function moorings(m: Parts) {
  housedBitts(m)
  housedCapstan(m)
  fairleads(m)
  cleats(m)
}
