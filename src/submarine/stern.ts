import { boat } from '../config/dimensions'
import { Parts, paint as p } from './parts'

export function stern(m: Parts) {
  for (const s of [-1, 1]) {
    const z = s * boat.shaftOffset
    m.rod(p.trim, [-21, -2.6, z * 0.64], [-29, -3.16, z], 0.34, 0.13)
    m.rod(p.bronze, [-28.8, -3.16, z], [-29.55, -3.16, z], 0.22, 0.08)
    for (let i = 0; i < 3; i++) {
      const a = (i * 2 * Math.PI) / 3
      m.rod(
        p.bronze,
        [-29, -3.16, z],
        [
          -29.18,
          -3.16 + boat.propellerRadius * Math.cos(a),
          z + boat.propellerRadius * Math.sin(a),
        ],
        0.09,
        0.195,
      )
    }
    m.rod(p.trim, [-28, -1, z * 0.5], [-28, -3.16, z], 0.096)
    m.box(p.trim, [-30.5, -2.49, z * 0.83], [1.46, 2.54, 0.16])
    m.box(p.trim, [-27.1, -1.89, 1.52 * s], [1.6, 0.16, 2.8], 0.1 * s)
    m.box(p.trim, [28.4, -1.65, 1.67 * s], [1.6, 0.15, 2.2], 0.16 * s)
  }
  m.box(p.trim, [-26.2, -4.03, 0], [9, 0.26, 0.32])
  m.rod(p.trim, [-30.4, -4, 0], [-25, -2, 0], 0.2)
  m.rod(p.trim, [-31, -3.95, -1], [-31, -3.95, 1], 0.12)
}
