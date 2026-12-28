import * as T from 'three'
import { c, Compartment } from './Compartment.ts'
import { face, handle, run } from './fittings.ts'
import { floor } from './layout.ts'

export function desk(m: Compartment, x: number, z: number, l: number) {
  const y = floor(x)
  m.round(c.trim, [x, y + 0.631, z], [l - 0.053, 0.173, 0.424])
  for (const dx of [-1, 1]) {
    m.round(c.oak, [x + dx * l * 0.236, y + 0.631, z + 0.211], [l * 0.455, 0.129, 0.032])
    handle(m, x + dx * l * 0.236, y + 0.631, z + 0.224, 1)
    m.box(c.trim, [x + dx * (l / 2 - 0.014), y + 0.788, z], [0.024, 0.044, 0.472])
  }
  m.box(c.trim, [x, y + 0.791, z - 0.231], [l, 0.051, 0.019])
  m.round(c.leather, [x, y + 0.777, z], [l * 0.61, 0.012, 0.352])
  m.round(c.linen, [x + 0.072, y + 0.791, z], [0.237, 0.014, 0.308])
  m.axial(c.trim, [x + 0.048, y + 0.803, z + 0.133], 0.005, 0.164)
}

export function receiver(m: Compartment, x: number, wireless: boolean) {
  const y = floor(x)
  // Separate receivers on the bench. Cast lips, tuning scales, meter glasses.
  for (const side of [-1, 1]) {
    const u = x + side * 0.27
    const tall = wireless ? side > 0 : side < 0
    const h = tall ? 0.707 : 0.531
    m.round(c.black, [u, y + 0.777 + h / 2, 1.309], [0.529, h, 0.363], 0.041)
    m.round(wireless ? c.iron : c.casing, [u, y + 0.777 + h / 2, 1.128], [0.506, h - 0.035, 0.046])
    const f = face(m, [u, y + 1.04, 1.106])
    if (tall) {
      f.dial(0.117, true)
      m.round(c.black, [u, y + 1.311, 1.106], [0.351, 0.161, 0.044])
      for (const a of [-1, 1]) face(m, [u + a * 0.082, y + 1.311, 1.086]).dial(0.067)
    } else {
      f.pin(c.black, 0, 0, 0, 0.043, 0.089, 32)
      f.rim(c.nickel, 0.042, 0.073, 0.005)
      f.pin(c.iron, 0, 0, 0.041, 0.075, 0.047, 20)
      m.round(c.glass, [u, y + 1.202, 1.105], [0.342, 0.086, 0.024])
      for (let j = -11; j <= 11; j++)
        m.box(c.face, [u + j * 0.013, y + 1.202, 1.089], [0.003, j % 4 ? 0.019 : 0.046, 0.006])
      m.box(c.red, [u - 0.031, y + 1.202, 1.082], [0.006, 0.062, 0.006])
    }
    for (const a of [-1, 1]) {
      run(
        m,
        c.nickel,
        0.009,
        [u + a * 0.211, y + 0.87, 1.112],
        [u + a * 0.211, y + 0.87, 1.047],
        [u + a * 0.211, y + 1.234, 1.047],
        [u + a * 0.211, y + 1.234, 1.112],
      )
      f.pin(c.brass, a * 0.158, 0, 0, 0.029, 0.017)
    }
    for (const v of [-0.157, -0.055, 0.055, 0.157]) {
      f.pin(c.rubber, v, -0.174, 0, 0.047, 0.031, 16)
      f.pin(c.face, v, -0.154, 0.047, 0.05, 0.004)
    }
    // Rear cable cleat and slots in the two different receiver faces.
    m.box(c.iron, [u, y + 0.805, 1.507], [0.295, 0.058, 0.116])
    for (const a of [-1, 1]) {
      for (let j = 0; j < 6; j++)
        m.box(c.black, [u + 0.154 * a, y + 1.105 + j * 0.014, 1.102], [0.056, 0.006, 0.011])
      f.pin(c.black, 0.151 * a, -0.065, 0, 0.026, 0.021, 24)
      f.pin(c.nickel, 0.151 * a, -0.065, 0.025, 0.034, 0.012)
      for (const dy of [-0.229, tall ? 0.406 : 0.228])
        f.pin(c.nickel, 0.218 * a, dy, 0, 0.008, 0.006)
    }
    if (wireless) {
      m.box(c.black, [u, y + 0.963, 1.099], [0.148, 0.034, 0.016])
      for (const dx of [-0.058, 0.058]) f.pin(c.nickel, dx, -0.076, 0.014, 0.019, 0.005)
    } else if (tall) f.wheel(0.134, 0.102, c.black)
    for (let j = 0; j < 3; j++)
      run(
        m,
        c.insulation,
        0.011,
        [u + 0.044 * j, y + 0.765 + h, 1.398],
        [u + 0.044 * j, y + 0.852 + h, 1.398],
        [u + 0.044 * j, y + 0.852 + h, 1.537],
        [u + 0.044 * j, y + 0.817, 1.537],
      )
  }
  // Paired receivers on a curved spring band on a stand.
  const u = x - 0.318
  m.post(c.iron, u, y + 0.768, 0.899, 0.022, 0.089)
  m.post(c.nickel, u, y + 0.78, 0.899, 0.305, 0.011)
  for (const z of [0.887, 0.911])
    m.add(c.iron, new T.TorusGeometry(0.113, 0.005, 6, 24, Math.PI), [u, y + 0.972, z])
  for (const a of [-1, 1]) {
    m.axial(c.black, [u + a * 0.109, y + 0.968, 0.899], 0.058, 0.047)
    m.rim(c.rubber, [u + a * 0.085, y + 0.968, 0.899], 0.043, 0.013)
    m.axial(c.nickel, [u + a * 0.134, y + 0.968, 0.899], 0.031, 0.006)
  }
  run(
    m,
    c.insulation,
    0.004,
    [u - 0.11, y + 0.937, 0.902],
    [u - 0.131, y + 0.781, 0.904],
    [x - 0.119, y + 0.781, 0.939],
    [x - 0.119, y + 0.934, 1.107],
  )
  // Stool tucked against the bench
  m.block(x, 0.772, 0.392, 0.392)
  m.post(c.iron, x, y, 0.772, 0.054, 0.176)
  m.post(c.nickel, x, y + 0.052, 0.772, 0.361, 0.038)
  m.post(c.leather, x, y + 0.41, 0.772, 0.079, 0.187, 0.174, 32)
  m.ring(c.trim, [x, y + 0.472, 0.772], 0.179, 0.006)
}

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
