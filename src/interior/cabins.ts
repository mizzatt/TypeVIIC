import * as T from 'three'
import { c, Compartment } from './Compartment.ts'
import { face, handle, run } from './fittings.ts'
import { floor } from './layout.ts'

export function stove(m: Compartment) {
  const y = floor(-6.64)
  m.round(c.sage, [-6.943, y + 0.43, -0.529], [0.748, 0.724, 0.084])
  m.round(c.iron, [-6.943, y + 0.377, -0.48], [0.654, 0.453, 0.042])
  m.round(c.casing, [-6.943, y + 0.377, -0.456], [0.587, 0.405, 0.027])
  handle(m, -6.943, y + 0.524, -0.442, 1, 0.389)
  for (let j = 0; j < 4; j++)
    face(m, [-7.194 + j * 0.166, y + 0.679, -0.496], Math.PI).pin(c.black, 0, 0, 0, 0.049, 0.037)
  for (const [x, z] of [
    [-7.155, -1.018],
    [-6.805, -1.018],
    [-6.98, -0.712],
  ]) {
    m.post(c.black, x, y + 0.855, z, 0.027, z > -0.8 ? 0.106 : 0.137)
    for (const r of [0.08, 0.112, 0.133])
      m.ring(c.iron, [x, y + 0.883, z], z > -0.8 ? r * 0.76 : r, 0.004)
  }
  m.post(c.nickel, -7.155, y + 0.886, -1.018, 0.194, 0.122)
  m.post(c.iron, -7.155, y + 1.079, -1.018, 0.025, 0.132, 0.094)
  m.post(c.black, -7.155, y + 1.103, -1.018, 0.027, 0.024)
  for (const a of [-1, 1]) handle(m, -7.155, y + 1.032, -1.018 + a * 0.11, a, 0.081)
  // Sink lip and swan neck
  for (const a of [-1, 1]) {
    m.box(c.nickel, [-6.31 + a * 0.248, y + 0.865, -0.9], [0.016, 0.027, 0.425])
    m.box(c.nickel, [-6.31, y + 0.865, -0.9 + a * 0.204], [0.506, 0.027, 0.016])
  }
  run(
    m,
    c.brass,
    0.015,
    [-6.39, y + 0.844, -1.18],
    [-6.39, y + 1.173, -1.18],
    [-6.39, y + 1.173, -0.971],
    [-6.39, y + 1.093, -0.971],
  )
  // Oven lands, pot restraints, utensils suspended beneath the store shelf.
  for (const a of [-1, 1]) {
    m.axial(c.iron, [-6.943 + a * 0.196, y + 0.184, -0.439], 0.019, 0.107)
    m.post(c.nickel, -6.944 + a * 0.345, y + 0.855, -0.603, 0.137, 0.014)
    m.post(c.brass, -6.39 + a * 0.046, y + 0.903, -1.182, 0.055, 0.016)
    m.axial(c.iron, [-6.39 + a * 0.046, y + 0.96, -1.182], 0.009, 0.064)
  }
  m.axial(c.nickel, [-6.944, y + 0.982, -0.603], 0.012, 0.685)
  m.axial(c.brass, [-6.902, y + 1.427, -1.219], 0.013, 0.736)
  for (const x of [-7.243, -6.565]) m.post(c.brass, x, y + 1.422, -1.219, 0.09, 0.014)
  for (const x of [-6.96, -6.838, -6.716]) {
    m.rim(c.nickel, [x, y + 1.419, -1.219], 0.021, 0.004)
    m.post(c.nickel, x, y + 1.204, -1.219, 0.201, 0.009)
    m.add(c.nickel, new T.SphereGeometry(0.049, 20, 12).scale(0.84, 1.36, 0.32), [
      x,
      y + 1.187,
      -1.219,
    ])
  }
  m.post(c.casing, -6.19, y + 1.164, -1.127, 0.337, 0.126)
  for (const h of [1.169, 1.456]) m.post(c.nickel, -6.19, y + h, -1.127, 0.024, 0.131)
  m.post(c.nickel, -6.19, y + 1.076, -1.127, 0.09, 0.031)
  m.rod(c.brass, [-6.19, y + 1.102, -1.13], [-6.19, y + 1.102, -0.997], 0.016)
  m.ring(c.nickel, [-6.19, y + 1.22, -1.127], 0.127, 0.01)
  m.round(c.trim, [-6.663, y + 1.674, -0.985], [1.259, 0.053, 0.489])
  for (let j = 0; j < 5; j++) {
    const x = -7.115 + 0.219 * j
    m.post(j % 2 ? c.enamel : c.rib, x, y + 1.7, -0.967, 0.167, 0.091)
    m.post(c.iron, x, y + 1.867, -0.967, 0.012, 0.093)
  }
  m.axial(c.brass, [-6.664, y + 1.788, -0.759], 0.013, 1.225)
  for (const x of [-7.267, -6.061]) m.post(c.brass, x, y + 1.659, -0.759, 0.15, 0.014)
  // Closed sanitary partition opposite
  m.round(c.trim, [-6.64, y + 0.889, 0.529], [0.727, 1.734, 0.028])
  m.round(c.oak, [-6.64, y + 0.889, 0.511], [0.657, 1.65, 0.022])
  for (let j = 0; j < 7; j++)
    m.box(c.trim, [-6.64, y + 0.253 + 0.032 * j, 0.492], [0.384, 0.017, 0.019])
  handle(m, -6.438, y + 0.9, 0.499, -1)
}
