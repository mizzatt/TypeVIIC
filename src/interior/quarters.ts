import { LatheGeometry, Vector2 } from 'three'
import { face } from './fittings.ts'
import { Compartment, c } from './Compartment.ts'
const sides = [-1, 1]
export { aftQuarters } from './pettyMess.ts'
export { forwardQuarters } from './accommodation.ts'
export { bowRoom, bowHeights } from './forward.ts'
export function breech(m: Compartment, x: number, y: number, z: number, dir: number) {
  // Only the sealed room-side housings. No bore or internal mechanisms.
  m.axial(c.casing, [x + dir * 1.28, y, z], 0.343, 2.55)
  m.axial(c.enamel, [x, y, z], 0.37, 0.104)
  const profile = [
    [0, 0.12],
    [0.112, 0.115],
    [0.217, 0.091],
    [0.257, 0.074],
    [0.267, 0.069],
    [0.276, 0.071],
    [0.285, 0.085],
    [0.3, 0.086],
    [0.311, 0.074],
    [0.311, 0.046],
    [0, 0.046],
  ]
  m.add(
    c.sage,
    new LatheGeometry(
      profile.map(([r, d]) => new Vector2(r, d)),
      64,
    ).rotateZ((dir * Math.PI) / 2),
    [x, y, z],
  )
  m.rim(c.nickel, [x - dir * 0.084, y, z], 0.291, 0.009)
  m.rim(c.casting, [x - dir * 0.047, y, z], 0.365, 0.014)
  m.round(c.casting, [x - dir * 0.133, y, z], [0.052, 0.091, 0.635], 0.024)
  m.round(c.rib, [x - dir * 0.158, y, z], [0.017, 0.052, 0.521], 0.008)
  m.axial(c.brass, [x - dir * 0.174, y, z], 0.059, 0.061)
  const f = face(m, [x, y, z], (dir * Math.PI) / 2)
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8
    f.pin(c.iron, 0.337 * Math.cos(a), 0.337 * Math.sin(a), 0.051, 0.073, 0.015, 6)
  }
  f.wheel(0.133, 0.217, c.black)
  // Manual designations I–V. Plate location and numbering order are visual estimates.
  const id = dir < 0 ? 5 : (y < -1.5 ? 3 : 1) + (z < 0 ? 1 : 0)
  m.round(c.black, f.pos(0, 0.187, 0.102), [0.013, 0.059, 0.124])
  const strokes = id < 4 ? id : id === 4 ? 1 : 0
  for (let i = 0; i < strokes; i++) {
    const u = id === 4 ? 0.034 : (i - (strokes - 1) / 2) * 0.023
    m.rod(c.face, f.pos(u, 0.17, 0.111), f.pos(u, 0.204, 0.111), 0.004)
  }
  if (id >= 4) {
    const u = id === 4 ? -0.01 : 0
    for (const s of sides)
      m.rod(c.face, f.pos(u, 0.17, 0.111), f.pos(u + s * 0.017, 0.204, 0.111), 0.004)
  }
  for (const a of sides)
    m.round(c.nickel, [x - dir * 0.106, y, z + a * 0.301], [0.147, 0.156, 0.053])
  m.block(x + dir * 1.12, z, 2.738, 0.76)
}
