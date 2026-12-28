import { face, run, handle } from './fittings.ts'
import { Compartment, c } from './Compartment.ts'
import { floor } from './layout.ts'
import { breech } from './quarters.ts'

export function diesels(m: Compartment) {
  const y = floor(-11)
  for (const s of [-1, 1]) {
    const z = s * 1.01
    m.block(-11.31, z, 6.3, 1.14)
    m.round(c.iron, [-11.31, y + 0.17, z], [6.18, 0.36, 1.1])
    m.round(c.casing, [-11.16, y + 0.63, z], [5.56, 0.84, 0.92], 0.07)
    // G.W. installation, two groups of three beneath a common manifold.
    for (const x of [-12.38, -9.94]) {
      m.round(c.sage, [x, y + 1.14, z], [2.408, 0.3, 0.85])
      m.axial(c.iron, [x, y + 1.03, s * 0.562], 0.043, 2.405)
    }
    m.axial(c.rib, [-11.2, y + 1.778, s * 1.208], 0.136, 5.23)
    for (const x of [-13.66, -11.19, -8.73])
      m.axial(c.nickel, [x, y + 1.778, s * 1.208], 0.15, 0.034)
    m.axial(c.brass, [-11.1, y + 0.34, s * 0.49], 0.021, 5.46)
    for (let i = 0; i < 53; i++)
      m.box(c.iron, [-13.69 + i * 0.098, y + 0.018, s * 0.34], [0.049, 0.024, 0.22])
    m.box(c.iron, [-11.13, y + 0.016, s * 0.216], [5.23, 0.031, 0.028])
    const side = s > 0 ? 0 : Math.PI
    m.axial(c.iron, [-11.23, y + 1.52, s * 1.13], 0.145, 5.33)
    m.axial(c.nickel, [-11.1, y + 1.18, s * 0.555], 0.033, 5.17)
    for (let i = 0; i < 6; i++) {
      const x = -13.18 + i * 0.801 + (i >= 3 ? 0.047 : 0)
      run(
        m,
        c.rib,
        0.082,
        [x, y + 1.58, s * 0.96],
        [x, y + 1.78, s * 0.96],
        [x, y + 1.78, s * 1.21],
      )
      for (const dx of [-0.26, 0.26]) {
        m.post(c.iron, x + dx, y + 1.669, s * 0.69, 0.049, 0.034, 0.034, 6)
        m.post(c.nickel, x + dx, y + 1.718, s * 0.69, 0.016, 0.021)
        m.post(c.casing, x + dx, y + 0.86, s * 0.586, 0.403, 0.047)
        m.rod(c.iron, [x + dx, y + 1.18, s * 0.552], [x + dx, y + 1.18, s * 0.695], 0.047)
      }
      m.round(c.iron, [x, y + 1.488, s * 0.583], [0.448, 0.149, 0.046])
      handle(m, x, y + 1.492, s * 0.561, -s, 0.265)
      run(
        m,
        c.copper,
        0.014,
        [x - 0.206, y + 1.59, s * 0.614],
        [x - 0.206, y + 1.59, s * 0.472],
        [x - 0.206, y + 1.003, s * 0.472],
        [x - 0.084, y + 1.003, s * 0.472],
        [x - 0.084, y + 1.003, s * 0.61],
      )
      m.post(c.brass, x - 0.206, y + 1.283, s * 0.472, 0.061, 0.029, 0.029, 6)
      face(m, [x + 0.133, y + 1.012, s * 0.576], side).wheel(0.09, 0.096)
      m.round(c.iron, [x, y + 0.63, s * 0.489], [0.25, 0.111, 0.02])
      handle(m, x, y + 0.63, s * 0.479, -s)
      m.axial(c.casing, [x, y + 0.34, s * 0.49], 0.034, 0.068)
      m.round(c.sage, [x, y + 1.43, s * 0.91], [0.739, 0.38, 0.64], 0.063)
      m.round(c.casing, [x, y + 1.642, s * 0.888], [0.69, 0.094, 0.65], 0.04)
      m.round(c.iron, [x, y + 0.642, s * 0.556], [0.67, 0.563, 0.07], 0.032)
      m.round(c.sage, [x, y + 0.64, s * 0.519], [0.599, 0.489, 0.047], 0.022)
      m.post(c.nickel, x, y + 1.24, s * 0.564, 0.311, 0.042)
      for (const dx of [-0.238, 0.238])
        for (const h of [0.463, 0.81])
          m.rod(c.nickel, [x + dx, y + h, s * 0.51], [x + dx, y + h, s * 0.476], 0.017)
    }
    m.axial(c.casing, [-14.12, y + 0.94, z], 0.469, 0.543)
    m.rim(c.nickel, [-14.41, y + 0.94, z], 0.366, 0.035)
    // Clutch end blower. Closed lobed cover and intake elbow.
    for (const h of [1.03, 1.41]) {
      m.axial(c.sage, [-14.16, y + h, z], 0.31, 0.53)
      m.rim(c.iron, [-14.436, y + h, z], 0.245, 0.017)
      m.axial(c.casing, [-14.438, y + h, z], 0.138, 0.038)
    }
    run(
      m,
      c.sage,
      0.12,
      [-14.15, y + 1.49, z],
      [-14.15, y + 1.78, z],
      [-13.61, y + 1.78, s * 1.208],
    )
    m.round(c.sage, [-8.43, y + 1.27, z], [0.248, 1.08, 1.022], 0.063)
    m.post(c.iron, -8.899, y + 1.56, s * 0.602, 0.672, 0.035)
    face(m, [-8.43, y + 1.53, s * 0.497], side).dial(0.114, true)
    m.axial(c.iron, [-8.28, y + 0.64, z], 0.407, 0.36)
    m.rim(c.nickel, [-8.06, y + 0.64, z], 0.265, 0.029)
  }
  // P26 looks up and aft at one high board with two meter groups.
  const towardBow = -Math.PI / 2
  m.round(c.sage, [-8.927, y + 2.126, 0], [0.16, 0.398, 1.275])
  m.round(c.black, [-8.834, y + 2.198, 0], [0.04, 0.285, 1.263])
  for (const s of [-1, 1]) {
    for (let k = 0; k < 3; k++)
      face(m, [-8.817, y + 2.253, s * (0.149 + k * 0.179)], towardBow).dial(0.063)
    for (let k = 0; k < 4; k++) {
      const v = s * (0.148 + k * 0.129)
      face(m, [-8.817, y + 2.128, v], towardBow).dial(0.05)
      run(m, c.copper, 0.009, [-8.823, y + 2.066, v], [-8.823, y + 1.999, v], [-8.88, y + 1.999, v])
    }
  }
  face(m, [-8.816, y + 2.223, 0], towardBow).dial(0.079, true)
  face(m, [-8.856, y + 1.95, 0], towardBow).wheel(0.157, 0.157)
}

export function motors(m: Compartment) {
  const y = floor(-18)
  breech(m, -22.05, -1.13, 0, -1)
  for (const s of [-1, 1]) {
    const z = s * 0.981
    m.block(-17.6, z, 3.94, 1.04)
    for (const x of [-19.1, -17.62, -16.12]) m.post(c.iron, x, y + 0.51, s * 1.22, 0.61, 0.074)
    m.axial(c.casing, [-17.62, y + 0.412, z], 0.473, 3.59)
    for (let i = 0; i < 7; i++)
      m.axial(i % 2 ? c.rib : c.iron, [-19.22 + 0.54 * i, y + 0.412, z], 0.488, 0.09)
    const angle = s > 0 ? 0 : Math.PI
    // Paired armature casings, bands and bolted inspection lids.
    for (const x of [-18.52, -16.72]) {
      for (const u of [-0.66, -0.56, 0.56, 0.66])
        m.rim(c.nickel, [x + u, y + 0.412, z], 0.474, 0.012)
      m.round(c.iron, [x, y + 0.453, s * 0.52], [0.835, 0.33, 0.113])
      m.round(c.sage, [x, y + 0.453, s * 0.461], [0.74, 0.285, 0.021])
      handle(m, x, y + 0.453, s * 0.45, -s, 0.275)
      for (const dx of [-0.32, 0.32])
        for (const h of [0.354, 0.549])
          face(m, [x, y, s * 0.45], angle).pin(c.nickel, dx, h, 0, 0.018, 0.016, 6)
    }
    for (let i = 0; i < 4; i++) {
      const x = -18.926 + i * 0.874
      m.round(c.casing, [x, y + 1.228, s * 1.048], [0.854, 0.817, 0.506])
      m.round(c.iron, [x, y + 1.253, s * 0.782], [0.812, 0.704, 0.063])
      for (const dx of [-0.239, 0, 0.239]) {
        if (i % 2 === 0) face(m, [x + dx, y + 1.445, s * 0.748], angle).dial(0.095)
        else {
          m.round(c.black, [x + dx, y + 1.44, s * 0.747], [0.204, 0.223, 0.038])
          m.box(c.face, [x + dx, y + 1.49, s * 0.726], [0.158, 0.075, 0.009])
          for (let k = -3; k <= 3; k++)
            m.box(c.black, [x + dx + 0.02 * k, y + 1.509, s * 0.72], [0.003, 0.022, 0.005])
          m.rod(c.red, [x + dx, y + 1.46, s * 0.719], [x + dx + 0.031, y + 1.516, s * 0.719], 0.003)
          face(m, [x + dx, y + 1.39, s * 0.733], angle).pin(c.brass, 0, 0, 0, 0.061, 0.034)
        }
        // British Main Motor Switchboards §§5–8. Only the enclosed front and
        // insulated handles face the passage. No exposed copper links.
        m.round(c.black, [x + dx, y + 1.124, s * 0.744], [0.191, 0.324, 0.051])
        m.round(c.casing, [x + dx, y + 1.124, s * 0.718], [0.166, 0.292, 0.024])
        const cover = face(m, [x + dx, y + 1.124, s * 0.707], angle)
        for (const a of [-1, 1])
          for (const b of [-1, 1]) cover.pin(c.nickel, 0.064 * a, 0.122 * b, 0, 0.008, 0.008, 6)
        cover.pin(c.iron, 0, 0.035, 0, 0.028, 0.052, 20)
        cover.pin(c.nickel, 0, 0.035, 0.028, 0.04, 0.031, 16)
        m.round(c.rubber, [x + dx, y + 1.101, s * 0.659], [0.039, 0.144, 0.035], 0.016)
        run(
          m,
          c.insulation,
          0.024,
          [x + dx, y + 1.59, s * 0.972],
          [x + dx, y + 1.756, s * 0.972],
          [x + dx, y + 1.756, s * 1.22],
          [x + dx, y + 1.58, s * 1.22],
        )
      }
      m.axial(c.black, [x, y + 0.857, s * 0.68], 0.029, 0.876)
      m.rod(c.nickel, [x, y + 0.857, s * 0.68], [x, y + 0.857, z], 0.021)
    }
    m.axial(c.casing, [-19.544, y + 0.421, z], 0.312, 0.322)
    m.rim(c.nickel, [-19.706, y + 0.421, z], 0.278, 0.023)
    m.block(-19.635, z, 0.191, 1.04)
    m.block(-20.68, s * 0.91, 1.53, 0.811)
    m.round(c.iron, [-20.68, y + 0.289, s * 0.91], [1.48, 0.56, 0.74])
    // P31 shows the horizontal opposed assembly to starboard.
    // The stowed wheel in P32 belongs on the port side.
    if (s > 0) {
      m.axial(c.sage, [-20.68, y + 0.939, 0.932], 0.31, 1.458)
      for (const dx of [-0.59, -0.451, 0, 0.451, 0.59])
        m.axial(c.iron, [-20.68 + dx, y + 0.939, 0.932], 0.337, 0.043)
      m.round(c.casing, [-20.68, y + 1.219, 0.936], [0.47, 0.328, 0.415])
      for (const dx of [-0.49, 0.49]) {
        m.round(c.iron, [-20.68 + dx, y + 0.608, 0.932], [0.168, 0.237, 0.484])
        run(
          m,
          c.copper,
          0.022,
          [-20.68 + dx, y + 1.148, 0.822],
          [-20.68 + dx, y + 1.44, 0.822],
          [-20.68 + dx * 0.29, y + 1.44, 0.822],
          [-20.68 + dx * 0.29, y + 1.326, 0.822],
        )
      }
      for (const dx of [-0.107, 0.107]) face(m, [-20.68 + dx, y + 1.244, 0.729], angle).dial(0.093)
    } else {
      for (const x of [-21.04, -20.37]) {
        m.post(c.casing, x, y + 0.54, -0.91, 0.732, 0.274)
        m.post(c.nickel, x, y + 1.265, -0.91, 0.068, 0.287)
      }
      for (let j = 0; j < 5; j++) m.post(c.iron, -21.04, y + 0.855 + 0.066 * j, -0.91, 0.027, 0.285)
      run(
        m,
        c.brass,
        0.031,
        [-21.04, y + 1.31, -0.91],
        [-21.04, y + 1.5, -0.91],
        [-20.37, y + 1.5, -0.91],
        [-20.37, y + 1.31, -0.91],
      )
      face(m, [-20.37, y + 0.963, -0.65], angle).wheel(0.243, 0.115, c.nickel)
    }
    m.axial(c.iron, [-21.43, y + 0.253, s * 0.805], 0.103, 4.1)
  }
}
