import { c, Compartment } from './Compartment.ts'
import { face, run } from './fittings.ts'

// P19 and the later Graph close-up show two controller housings, the
// large port-end scale and smaller faces flanking two vertical indicators.
export function controllers(m: Compartment, y: number) {
  m.block(3.461, 1.342, 2.684, 0.827)
  m.round(c.casing, [3.461, y + 0.47, 1.487], [2.649, 0.915, 0.772])
  m.round(c.sage, [3.461, y + 1.302, 1.282], [2.666, 0.898, 0.112])
  for (const x of [2.76, 3.788]) {
    m.round(c.casting, [x, y + 0.844, 1.217], [0.55, 0.56, 0.337], 0.08)
    m.round(c.zinc, [x, y + 0.852, 1.049], [0.416, 0.305, 0.061], 0.025)
    face(m, [x, y + 0.844, 1.045]).wheel(0.306, 0.126, c.nickel)
    m.block(x, 1.015, 0.68, 0.36)
    m.round(c.casting, [x, y + 0.845, 0.889], [0.19, 0.139, 0.085])
    m.round(c.rib, [x, y + 0.845, 0.846], [0.171, 0.12, 0.013])
    for (const s of [-1, 1]) {
      for (const b of [-1, 1])
        face(m, [x, y + 0.845, 0.836]).pin(c.nickel, 0.072 * s, 0.047 * b, -0.005, 0.005, 0.006, 6)
      m.post(c.casting, x + s * 0.193, y, 0.996, 0.649, 0.051)
      m.post(c.nickel, x + s * 0.193, y + 0.13, 0.996, 0.053, 0.063)
      run(
        m,
        c.copper,
        0.015,
        [x + s * 0.19, y + 0.41, 1.16],
        [x + s * 0.19, y + 0.41, 0.931],
        [x + s * 0.353, y + 0.41, 0.931],
        [x + s * 0.353, y + 0.144, 0.931],
        [x + s * 0.353, y + 0.144, 1.18],
      )
    }
    for (let k = -2; k <= 2; k++)
      m.box(c.black, [x + 0.064 * k, y + 0.493, 1.084], [0.037, 0.108, 0.045])
  }
  for (const [x, h, r] of [
    [2.494, 1.479, 0.217],
    [2.883, 1.644, 0.077],
    [2.89, 1.44, 0.108],
    [2.839, 1.214, 0.093],
    [3.701, 1.506, 0.169],
    [4.068, 1.624, 0.107],
    [4.095, 1.351, 0.124],
    [4.449, 1.576, 0.117],
    [4.459, 1.299, 0.082],
  ]) {
    const f = face(m, [x, y + h, 1.312])
    f.pin(c.casting, 0, 0, 0, 0.176, r * 0.755)
    face(m, [x, y + h, 1.179]).dial(r, r > 0.175)
    run(
      m,
      c.brass,
      0.011,
      [x, y + h, 1.261],
      [x, y + h - r - 0.043, 1.261],
      [x, y + h - r - 0.043, 1.322],
    )
  }
  for (const x of [3.144, 3.39]) {
    m.round(c.iron, [x, y + 1.403, 1.237], [0.192, 0.665, 0.211], 0.036)
    m.round(c.nickel, [x, y + 1.403, 1.126], [0.134, 0.63, 0.043])
    m.box(c.face, [x, y + 1.403, 1.101], [0.107, 0.588, 0.009])
    for (let j = 0; j < 29; j++)
      m.box(
        c.black,
        [x - 0.032, y + 1.128 + j * 0.0195, 1.094],
        [j % 4 ? 0.017 : 0.034, 0.004, 0.003],
      )
    m.box(c.red, [x, y + 1.394, 1.092], [0.019, 0.139, 0.006])
    run(m, c.iron, 0.022, [x, y + 1.1, 1.226], [x, y + 1.016, 1.226], [x, y + 1.016, 1.411])
  }
  for (const h of [1.08, 1.421, 1.734]) {
    m.axial(c.iron, [3.415, y + h, 1.229], 0.019, 2.475)
    for (const x of [2.221, 3.531, 4.61]) m.axial(c.nickel, [x, y + h, 1.229], 0.033, 0.046)
  }
  // Recessed floor-level selector cases and outboard bracket.
  for (const x of [2.295, 3.295, 4.335]) {
    m.round(c.iron, [x, y + 0.29, 1.092], [0.232, 0.444, 0.093])
    for (const h of [0.161, 0.296, 0.424])
      face(m, [x, y + h, 1.054]).pin(c.brass, 0, 0, 0, 0.044, 0.035, 12)
  }
}

// P20–21 and Graph trimming/blowing panels. Cast branches in vertical
// banks and full-height risers in front of the lower starboard backing.
export function manifolds(m: Compartment, y: number) {
  m.block(0.928, 1.34, 2.36, 0.927)
  m.round(c.rib, [0.928, y + 0.879, 1.29], [2.335, 1.758, 0.111])
  for (const [i, x] of [-0.093, 0.188, 0.51, 0.817, 1.12, 1.445, 1.812, 2.021].entries()) {
    const z = i === 6 ? 0.998 : 1.109
    m.post(i % 2 ? c.sage : c.casting, x, y, z, 1.77, 0.057)
    run(m, c.sage, 0.055, [x, y + 1.63, z], [x, y + 1.77, z], [x, y + 1.77, 1.297])
    for (const h of [0.16, 1.62]) m.post(c.zinc, x, y + h, z, 0.053, 0.079)
    if (i > 5) {
      for (const h of [0.41, 0.762, 1.121, 1.44])
        face(m, [x, y + h, z], 0).wheel(0.088, 0.113, c.iron)
      continue
    }
    const n = [4, 5, 4, 5, 3, 4][i]
    for (let k = 0; k < n; k++) {
      const h = 0.366 + 0.252 * k + (i % 2) * 0.058
      const f = face(m, [x, y + h, z])
      f.pin(c.casting, 0, 0, -0.207, 0.098, 0.059)
      f.pin(c.brass, 0, 0, 0.099, 0.129, 0.04, 6)
      f.wheel(0.096, 0.166, i === 2 || i === 3 ? c.black : c.casting)
      m.round(c.iron, [x, y + h - 0.116, z - 0.049], [0.125, 0.036, 0.02], 0.006)
      for (const s of [-1, 1]) f.pin(c.nickel, 0.05 * s, -0.116, 0.054, 0.064, 0.006)
    }
    if (i !== 4) face(m, [x, y + 1.613, z - 0.03]).dial(0.103)
  }
  for (const h of [0.209, 1.545]) m.axial(c.casing, [0.936, y + h, 1.324], 0.063, 2.17)
  face(m, [1.12, y + 1.43, 1.083]).wheel(0.185, 0.184, c.black)
  m.block(1.12, 0.904, 0.46, 0.13)
}
