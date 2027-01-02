import * as T from 'three'
import { c, Compartment } from './Compartment.ts'
import { floor, openings, pressureSection } from './layout.ts'
import { face } from './fittings.ts'

// Sketchbook 18 and British Cables §3. Trunks follow the shoulders, ending
// in housings on each side of the divisions. The runs are visual only.
export function services(m: Compartment, j: number) {
  const ends = [-21.9, ...openings.map((d) => d.x), 21]

  const a = ends[j] + 0.099,
    // The mess ceiling ends at the hull strap, aft of the frame 39 throat.
    b = ends[j + 1] + (j === 2 ? openings[j].dish : 0) - 0.099,
    count = Math.ceil((b - a) / 0.97)
  for (const s of [-1, 1]) {
    // Cable trays run outboard of the duct over narrow accommodation.
    const tray = j === 2 || j === 4 ? 1 : -1
    const point = (i: number, offset = 0, inset = 0.309): [number, number, number] => {
      const x = a + (i * (b - a)) / count,
        { centerY, radius } = pressureSection(x)!
      // Clear the diesel board, motor meters, pantry shelf, radio
      // partitions and the two suspended forward beams respectively.
      const angle = [0.313, 0.436, 0.247, 0.435, 0.207, 0.444][j] + offset
      return [
        x,
        centerY + (radius - inset) * Math.cos(angle),
        s * (radius - inset) * Math.sin(angle),
      ]
    }
    for (let i = 0; i <= count; i++) {
      const p = point(i),
        q = point(i + 1)
      if (i < count) {
        m.rod(s < 0 ? c.rib : c.sage, p, q, 0.098, 0.098, 16)
        for (let k = 0; k < 4; k++)
          m.rod(
            k === 3 ? c.copper : c.insulation,
            point(i, tray * (0.092 + k * 0.022)),
            point(i + 1, tray * (0.092 + k * 0.022)),
            k === 3 ? 0.018 : 0.014,
          )
      }
      m.axial(c.iron, p, 0.111, 0.048)
      m.rod(c.rib, point(i, 0, 0.04), point(i, 0, 0.326), 0.033)
      m.rod(c.nickel, point(i, tray * 0.185, 0.334), point(i, tray * 0.069, 0.334), 0.016)
      m.rod(c.iron, point(i, tray * 0.146, 0.334), point(i, tray * 0.146, 0.054), 0.012)
      if (i === 0 || i === count) {
        const [x, y, z] = point(i, tray * 0.056)
        m.round(c.casing, [x, y, z], [0.177, 0.246, 0.392])
        for (const u of [-1, 1]) m.axial(c.brass, [x, y + 0.071 * u, z], 0.017, 0.193)
      } else if (i % 3 === 1 && j < 3) {
        const [x, y, z] = p
        m.post(c.casing, x, y - 0.138, z, 0.089, 0.086)
        for (let k = 0; k < 4; k++)
          m.box(c.iron, [x, y - 0.137 + k * 0.016, z - s * 0.075], [0.108, 0.009, 0.025])
      }
    }
  }
}
export function doorTrim(m: Compartment) {
  for (const d of openings) {
    for (const s of [-1, 1]) {
      const sign = (s * Math.PI) / 2
      const p = face(m, [d.x, d.y, d.z], sign)
      if (d.round) {
        for (let k = 0; k < 20; k++) {
          const a = (k * Math.PI) / 10
          p.pin(c.nickel, 0.466 * Math.cos(a), 0.466 * Math.sin(a), 0.062, 0.085, 0.013, 6)
        }
      } else
        for (const u of [-1, 1])
          for (const h of [-0.55, 0, 0.55]) {
            m.round(c.iron, p.pos(u * 0.331, h, 0.078), [0.04, 0.087, 0.052])
            p.pin(c.nickel, u * 0.331, h, 0.081, 0.114, 0.016, 6)
          }
      // Straight jamb posts cut through the dish at 39 and 50½ and the WC pump at 63.
      const onDish = d.round && s * d.dish > 0
      for (const k of [-1, 1]) {
        if (onDish || (d.frame === 63 && s < 0 && k < 0)) continue
        m.post(c.rib, d.x + s * 0.078, floor(d.x + s * 0.078), d.z + k * 0.732, 1.807, 0.035)
      }
      const center = onDish ? d.z : 0
      if (d.frame === 63 && s > 0) continue
      const y = floor(d.x + s * 0.29)
      m.box(c.iron, [d.x + s * 0.29, y + 0.024, center], [0.36, 0.029, 1.02])
      for (let k = -9; k <= 9; k++)
        m.box(c.nickel, [d.x + s * 0.29, y + 0.042, center + k * 0.052], [0.343, 0.014, 0.021])
    }
  }
}
export function lampGuard(m: Compartment, bulb: Compartment, x: number, y: number, z: number) {
  m.post(c.casing, x, y - 0.039, z, 0.061, 0.107, 0.073)
  bulb.add(c.lamp, new T.SphereGeometry(0.083, 16, 10).scale(1, 0.8, 1), [x, y - 0.124, z])
  for (const h of [0.118, 0.163]) m.ring(c.iron, [x, y - h, z], h === 0.118 ? 0.118 : 0.091, 0.006)
  for (let j = 0; j < 8; j++) {
    const a = (j * Math.PI) / 4
    m.rod(
      c.iron,
      [x + 0.132 * Math.cos(a), y - 0.062, z + 0.132 * Math.sin(a)],
      [x + 0.077 * Math.cos(a), y - 0.187, z + 0.077 * Math.sin(a)],
      0.005,
    )
  }
  m.ring(c.iron, [x, y - 0.185, z], 0.074, 0.006)
}
