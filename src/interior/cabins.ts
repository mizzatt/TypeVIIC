import * as T from 'three'
import { c, Compartment } from './Compartment.ts'
import { face, handle, run } from './fittings.ts'
import { floor } from './layout.ts'

import { pettyMess } from '../config/dimensions.ts'
import { locker, signs as sides } from './joinery.ts'
import { crate, tin } from './stores.ts'

export function galley(m: Compartment) {
  const y = floor(-6.64)
  m.round(c.iron, [-6.96, y + 0.413, -0.92], [0.788, 0.77, 0.78])
  m.round(c.black, [-6.96, y + 0.031, -0.92], [0.75, 0.062, 0.71])
  locker(m, -6.267, y + 0.303, -0.552, 0.577, 0.606, 0.745, 2)
  m.block(-6.666, -0.867, 1.41, 0.876)
  m.round(c.nickel, [-6.962, y + 0.827, -0.91], [0.804, 0.065, 0.79])
  m.round(c.nickel, [-6.016, y + 0.827, -0.91], [0.088, 0.065, 0.79])
  for (const a of sides) {
    m.box(c.nickel, [-6.31, y + 0.827, -0.9 + a * 0.295 - 0.005], [0.5, 0.064, a > 0 ? 0.19 : 0.21])
    m.box(c.zinc, [-6.31 + a * 0.25, y + 0.735, -0.9], [0.014, 0.246, 0.417])
    m.box(c.zinc, [-6.31, y + 0.735, -0.9 + a * 0.201], [0.494, 0.246, 0.014])
  }
  m.box(c.oak, [-6.284, y + 0.708, -0.543], [0.545, 0.18, 0.032])
  m.box(c.zinc, [-6.31, y + 0.623, -0.9], [0.503, 0.017, 0.409])
  m.post(c.black, -6.338, y + 0.63, -0.977, 0.006, 0.029)
  m.ring(c.nickel, [-6.338, y + 0.637, -0.977], 0.031, 0.004)

  stove(m)
  // Splash back, pantry shelf and boiler straps.
  m.box(c.sage, [-6.67, y + 0.847, -1.326], [1.41, 1.694, 0.036])
  for (const x of [-7.257, -6.068]) {
    m.box(c.iron, [x, y + 1.573, -1.047], [0.032, 0.15, 0.55])
  }
  for (const h of [1.22, 1.41]) m.box(c.iron, [-6.19, y + h, -1.283], [0.091, 0.038, 0.075])
  // Sea and fresh water feeds. Keep the pump handle outside the boiler.
  m.post(c.bronze, -6.488, y + 0.858, -1.196, 0.295, 0.032)
  m.rod(c.iron, [-6.488, y + 1.145, -1.196], [-6.488, y + 1.311, -0.978], 0.012)
  m.axial(c.trim, [-6.488, y + 1.311, -0.978], 0.018, 0.104)
  run(
    m,
    c.copper,
    0.013,
    [-6.488, y + 1.061, -1.196],
    [-6.488, y + 1.061, -0.985],
    [-6.488, y + 1.012, -0.985],
  )
  // Closed heads and adjacent cold cupboard, separated from the mess.
  m.box(c.enamel, [-6.305, y + 0.91, 0.621], [0.73, 1.82, 0.065])
  m.box(c.enamel, [-7.047, y + 0.87, 1.223], [0.754, 1.74, 0.041])
  m.box(c.sage, [-6.663, y + 0.894, 0.882], [0.034, 1.788, 0.68])
  // Deep fiddled rack, cold cupboard below.
  for (const h of [0.899, 1.271, 1.664]) {
    m.box(c.trim, [-7.039, y + h, 0.854], [0.746, 0.038, 0.7])
    m.axial(c.brass, [-7.039, y + h + 0.105, 0.528], 0.011, 0.747)
    for (const x of [-7.384, -6.698]) m.post(c.brass, x, y + h + 0.016, 0.528, 0.102, 0.012)
  }
  crate(m, -7.047, y + 0.918, 0.787, 2)
  for (let i = 0; i < 5; i++) tin(m, -7.29 + i * 0.12, y + 1.29, 0.643, i + 2)

  m.block(-6.69, 0.905, 1.5, 0.854)
  m.box(c.sage, [-7.048, y + 0.44, 0.882], [0.752, 0.88, 0.678])
  for (const h of [0.445]) {
    m.round(c.rib, [-7.048, y + h, 0.506], [0.705, 0.782, 0.056])
    handle(m, -6.83, y + h, 0.48, -1)
    for (const dy of [-0.256, 0.256])
      m.round(c.iron, [-7.346, y + h + dy, 0.475], [0.136, 0.051, 0.023])
  }
  for (const x of [-7.416, -5.981]) m.box(c.sage, [x, y + 0.909, 0.97], [0.048, 1.818, 0.646])
  m.round(c.trim, [-6.307, y + 0.905, 0.56], [0.714, 1.797, 0.065])
  m.round(c.oak, [-6.307, y + 0.903, 0.519], [0.636, 1.707, 0.029])
  for (let j = 0; j < 7; j++)
    m.box(c.trim, [-6.307, y + 0.253 + 0.032 * j, 0.496], [0.384, 0.017, 0.019])
  handle(m, -6.094, y + 0.9, 0.505, -1)
  for (const h of [0.253, 1.489]) m.post(c.brass, -6.634, y + h, 0.503, 0.119, 0.013)
}
function stove(m: Compartment) {
  const y = floor(-6.64)
  m.round(c.sage, [-6.943, y + 0.43, -0.529], [0.748, 0.724, 0.084])
  m.round(c.iron, [-6.943, y + 0.377, -0.48], [0.654, 0.453, 0.042])
  m.round(c.casing, [-6.943, y + 0.377, -0.456], [0.587, 0.405, 0.027])
  handle(m, -6.943, y + 0.524, -0.442, 1, 0.389)
  for (let j = 0; j < 4; j++) {
    const dial = face(m, [-7.194 + j * 0.166, y + 0.679, -0.496], Math.PI)
    dial.pin(c.nickel, 0, 0, 0, 0.017, 0.052, 24)
    dial.pin(c.black, 0, 0, 0.017, 0.049, 0.037, 20)
    m.rod(c.linen, dial.pos(0, 0.009, 0.049), dial.pos(0.009, 0.031, 0.049), 0.003)
  }
  for (const [i, [x, z]] of [
    [-7.155, -1.018],
    [-6.805, -1.018],
    [-6.98, -0.712],
  ].entries()) {
    const radius = pettyMess.plates[i] / 2
    m.post(c.black, x, y + 0.855, z, 0.027, radius, radius, 40)
    for (const r of [0.08, 0.112, 0.133])
      m.ring(c.iron, [x, y + 0.883, z], (radius * r) / 0.146, 0.004)
  }
  m.post(c.nickel, -7.155, y + 0.883, -1.018, 0.194, 0.122)
  m.post(c.iron, -7.155, y + 1.077, -1.018, 0.025, 0.132, 0.094)
  m.post(c.black, -7.155, y + 1.102, -1.018, 0.027, 0.024)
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
    for (const offset of [-0.04, 0.04])
      m.box(c.nickel, [-6.943 + a * 0.196 + offset, y + 0.156, -0.452], [0.024, 0.064, 0.036])
    m.post(c.nickel, -6.944 + a * 0.345, y + 0.855, -0.603, 0.137, 0.014)
    m.post(c.brass, -6.39 + a * 0.046, y + 0.903, -1.182, 0.055, 0.016)
    m.axial(c.iron, [-6.39 + a * 0.046, y + 0.96, -1.182], 0.009, 0.064)
  }
  m.axial(c.nickel, [-6.944, y + 0.982, -0.603], 0.012, 0.685)
  m.axial(c.brass, [-6.902, y + 1.427, -1.219], 0.013, 0.736)
  for (const x of [-7.243, -6.565]) m.post(c.brass, x, y + 1.422, -1.219, 0.233, 0.014)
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
  m.round(c.trim, [-6.663, y + 1.674, -0.985], [1.259, 0.053, 0.663])
  for (let i = 0; i < 9; i++) tin(m, -7.169 + i * 0.126, y + 1.701, -0.857, i)
  m.axial(c.brass, [-6.664, y + 1.788, -0.759], 0.013, 1.225)
  for (const x of [-7.267, -6.061]) m.post(c.brass, x, y + 1.659, -0.759, 0.15, 0.014)
}
