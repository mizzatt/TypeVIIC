import { c, Compartment } from './Compartment.ts'
import { face, run } from './fittings.ts'

// P19. Keep a clear gap between the square hubs, vertical indicators and
// the dial faces. All scale artwork is illustrative.
export function controllers(m: Compartment, y: number) {
  m.block(3.84, 1.336, 2.158, 0.962)
  for (const x of [2.863, 3.828, 4.809]) {
    m.post(c.casing, x, y, 1.32, 1.729, 0.038)
    m.round(c.iron, [x, y + 0.028, 1.32], [0.19, 0.056, 0.26])
  }
  for (const h of [0.27, 0.94, 1.51]) {
    m.axial(c.rib, [3.84, y + h, 1.38], 0.042, 2.175)
    for (const x of [2.863, 3.828, 4.809]) m.axial(c.iron, [x, y + h, 1.38], 0.061, 0.074)
  }
  for (const x of [3.393, 4.284]) {
    // Cast pedestal, terminal box and twin pipe returns
    m.round(c.casting, [x, y + 0.063, 1.222], [0.522, 0.124, 0.452], 0.043)
    m.post(c.sage, x, y + 0.116, 1.233, 0.55, 0.205, 0.142, 32)
    for (const sign of [-1, 1]) {
      const u = x + sign * 0.266
      run(
        m,
        c.copper,
        0.019,
        [u, y, 1.15],
        [u, y + 0.427, 1.15],
        [x + sign * 0.109, y + 0.427, 1.15],
      )
      for (const rise of [0.072, 0.304]) m.post(c.bronze, u, y + rise, 1.15, 0.039, 0.029, 0.029, 6)
    }
    m.round(c.casing, [x, y + 0.805, 1.203], [0.508, 0.497, 0.341], 0.078)
    const f = face(m, [x, y + 0.81, 1.045])
    f.pin(c.rib, 0, 0, 0, 0.062, 0.191, 36)
    f.rim(c.iron, 0.061, 0.177, 0.011)
    f.wheel(0.294, 0.153, c.nickel)
    m.round(c.casting, [x, y + 0.81, 0.887], [0.223, 0.185, 0.096], 0.018)
    for (const side of [-1, 1]) {
      m.round(c.iron, [x + side * 0.147, y + 0.81, 0.891], [0.058, 0.098, 0.041], 0.009)
      face(m, [x + side * 0.147, y + 0.81, 0.875]).pin(c.bronze, 0, 0, 0, 0.024, 0.018, 8)
    }
    m.round(c.sage, [x, y + 0.81, 0.835], [0.199, 0.16, 0.014], 0.005)
    for (const a of [-1, 1])
      for (const b of [-1, 1]) f.pin(c.nickel, a * 0.085, b * 0.066, 0.216, 0.224, 0.006, 6)
    m.round(c.iron, [x, y + 0.321, 1.042], [0.186, 0.216, 0.068])
    for (let j = -2; j <= 2; j++)
      m.box(c.rib, [x + j * 0.03, y + 0.32, 1.005], [0.012, 0.152, 0.009])
  }
  for (const x of [3.737, 3.921]) {
    m.round(c.casing, [x, y + 1.398, 1.215], [0.158, 0.66, 0.21])
    m.round(c.nickel, [x, y + 1.398, 1.104], [0.129, 0.619, 0.029])
    m.box(c.face, [x, y + 1.398, 1.086], [0.101, 0.58, 0.008])
    for (let j = 0; j <= 30; j++)
      m.box(
        c.black,
        [x - 0.029, y + 1.129 + j * 0.018, 1.08],
        [j % 5 ? 0.019 : 0.037, 0.003, 0.003],
      )
    m.post(c.brass, x + 0.024, y + 1.111, 1.076, 0.57, 0.006)
    m.box(c.red, [x + 0.01, y + 1.383, 1.067], [0.049, 0.013, 0.009])
    run(m, c.iron, 0.017, [x, y + 1.08, 1.19], [x, y + 0.94, 1.19], [x, y + 0.94, 1.374])
  }
  for (const [x, h, r] of [
    [3.105, 1.421, 0.204],
    [3.236, 1.698, 0.068],
    [3.475, 1.269, 0.116],
    [3.49, 1.525, 0.093],
    [3.511, 1.713, 0.064],
    [4.222, 1.472, 0.171],
    [4.193, 1.19, 0.073],
    [4.554, 1.619, 0.105],
    [4.568, 1.354, 0.119],
    [4.79, 1.507, 0.068],
    [4.79, 1.192, 0.083],
  ]) {
    const z = 1.129 + (r < 0.1 ? 0.037 : 0)
    face(m, [x, y + h, 1.383]).pin(c.casting, 0, 0, 0, 1.394 - z, 0.78 * r, 28)
    face(m, [x, y + h, z]).dial(r, r > 0.18)
    run(m, c.brass, 0.009, [x, y + h, 1.282], [x, y + 0.94, 1.282], [x, y + 0.94, 1.375])
  }
}

// Separate the heavy lower water pipes, stacked air valves and small
// copper branches. P19–21 and the later Graph blowing panel views.
export function manifolds(m: Compartment, y: number) {
  m.block(1.213, 1.344, 3.02, 0.897)
  m.round(c.sage, [1.21, y + 0.855, 1.411], [3.014, 1.706, 0.084])
  for (const h of [0.153, 0.546, 1.036, 1.414]) m.axial(c.iron, [1.205, y + h, 1.307], 0.045, 2.978)
  for (const [i, x] of [
    -0.124, 0.155, 0.447, 0.759, 1.122, 1.458, 1.741, 2.016, 2.29, 2.566,
  ].entries()) {
    const heavy = i < 4,
      z = heavy ? 1.19 : 1.235
    run(
      m,
      heavy ? c.casing : c.sage,
      heavy ? 0.064 : 0.042,
      [x, y, z],
      [x, y + 1.69, z],
      [x, y + 1.69, 1.397],
    )
    const rises = heavy ? [0.314, 0.725, 1.16] : [0.251, 0.526, 0.801, 1.076, 1.351]
    for (const [j, h] of rises.entries()) {
      const f = face(m, [x, y + h, z])
      const r = heavy ? 0.114 : 0.087
      f.pin(c.casting, 0, 0, -0.134, 0.081, r * 0.73, 20)
      f.pin(c.bronze, 0, 0, 0.08, 0.119, r * 0.48, 6)
      f.rim(c.nickel, 0.079, r * 0.69, 0.005)
      face(m, [x, y + h, z - 0.116]).wheel(r, 0.101, (i + j) % 5 ? c.iron : c.casing)
      m.post(c.nickel, x, y + h - 0.106, z, 0.022, heavy ? 0.078 : 0.055)
    }
    if (i === 4) face(m, [x, y + 1.574, 1.23]).wheel(0.138, 0.19)
    else {
      face(m, [x, y + 1.56, 1.238]).pin(c.iron, 0, 0, -0.014, 0.134, 0.077, 24)
      face(m, [x, y + 1.56, 1.111]).dial(i % 3 ? 0.078 : 0.103)
    }
    const u = x + 0.108
    run(
      m,
      c.copper,
      0.009,
      [u, y, 1.324],
      [u, y + 1.732, 1.324],
      [u, y + 1.732, 1.156],
      [x, y + 1.732, 1.156],
      [x, y + 1.592, 1.156],
      [x, y + 1.592, 1.234],
    )
  }
  // Aft valve chest and its rising connections beside the dished door.
  m.block(-0.887, 1.266, 1.047, 0.764)
  m.round(c.rib, [-0.894, y + 0.65, 1.338], [0.992, 1.266, 0.201])
  for (const [i, x] of [-1.203, -0.91, -0.61].entries()) {
    m.post(c.casting, x, y, 1.122, 1.392, 0.075)
    for (const h of [0.189, 0.617, 1.172]) {
      face(m, [x, y + h, 1.242]).pin(c.sage, 0, 0, 0, 0.21, 0.093, 16)
      face(m, [x, y + h, 1.043]).wheel(0.118, 0.112)
    }
    run(
      m,
      c.copper,
      0.019,
      [x, y + 1.38, 1.122],
      [x, y + 1.65, 1.122],
      [x, y + 1.65, 1.367],
      [x, y + 1.238, 1.367],
    )
    face(m, [x, y + 1.432, 1.129]).dial(0.088, i === 1)
  }
}
