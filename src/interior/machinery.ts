import { heads, gauge } from './dieselDrive.ts'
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
    m.axial(c.nickel, [-11.16, y + 1.03, s * 0.562], 0.049, 0.082)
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
    for (const end of [-13.68, -8.524])
      m.rod(c.casing, [end, y + 1.18, s * 0.556], [end, y + 1.18, s * 0.759], 0.041)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      m.axial(
        c.iron,
        [-14.447, y + 1.41 + 0.268 * Math.sin(a), z + 0.268 * Math.cos(a)],
        0.019,
        0.045,
      )
    }
    for (const x of heads) {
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
      handle(m, x, y + 1.492, s * 0.561, -s, 0.167)
      run(
        m,
        c.copper,
        0.014,
        [x - 0.214, y + 1.59, s * 0.614],
        [x - 0.214, y + 1.59, s * 0.454],
        [x - 0.214, y + 1.003, s * 0.454],
        [x - 0.084, y + 1.003, s * 0.454],
        [x - 0.084, y + 1.003, s * 0.61],
      )
      m.post(c.brass, x - 0.214, y + 1.283, s * 0.454, 0.061, 0.029, 0.029, 6)
      face(m, [x + 0.269, y + 1.012, s * 0.576], side).wheel(0.084, 0.126)
      m.round(c.iron, [x, y + 0.63, s * 0.489], [0.25, 0.111, 0.02])
      handle(m, x, y + 0.63, s * 0.479, -s)
      m.axial(c.casing, [x, y + 0.34, s * 0.49], 0.034, 0.068)
      m.round(c.sage, [x, y + 1.43, s * 0.91], [0.739, 0.38, 0.64], 0.063)
      // Peaked covers and paired bosses above the access doors (P27,29).
      m.round(c.iron, [x, y + 1.622, s * 0.888], [0.716, 0.035, 0.654])
      m.round(c.casting, [x, y + 1.656, s * 0.888], [0.699, 0.08, 0.649], 0.037)
      for (const dx of [-0.147, 0.147]) {
        // British survey, Main Engine Cylinder Heads §4. The two fork
        // cheeks straddle a moving arm on a common transverse pin.
        const cx = x + dx
        for (const k of [-1, 1]) {
          m.round(c.casing, [cx + k * 0.061, y + 1.754, s * 0.673], [0.025, 0.154, 0.084], 0.011)
          m.axial(c.brass, [cx + k * 0.077, y + 1.822, s * 0.673], 0.021, 0.014)
        }
        m.axial(c.iron, [cx, y + 1.822, s * 0.673], 0.026, 0.151)
        m.post(c.casting, cx, y + 1.689, s * 0.843, 0.042, 0.082, 0.062)

        m.post(c.casting, x + dx, y + 0.951, s * 0.52, 0.128, 0.054)
        m.post(c.brass, x + dx, y + 1.079, s * 0.52, 0.047, 0.039, 0.039, 6)
        m.post(c.casting, cx, y + 1.121, s * 0.52, 0.173, 0.033)
        m.post(c.brass, cx, y + 1.281, s * 0.52, 0.031, 0.037, 0.033, 6)
        const pipe = x + Math.sign(dx) * 0.284
        run(
          m,
          c.copper,
          0.009,
          [pipe, y + 1.672, s * 0.63],
          [pipe, y + 1.672, s * 0.47],
          [pipe, y + 1.572, s * 0.47],
          [pipe, y + 1.314, s * 0.47],
          [pipe, y + 1.314, s * 0.616],
        )
      }
      const pump = face(m, [x, y + 1.14, s * 0.446], side)
      pump.pin(c.iron, 0, 0, 0, 0.013, 0.048, 20)
      pump.pin(c.brass, 0, 0, 0.013, 0.023, 0.029, 6)
      for (const u of [-1, 1])
        for (const v of [-1, 1]) pump.pin(c.nickel, u * 0.048, v * 0.071, 0, 0.012, 0.01, 6)
      // Inboard pump and feed union, with short branches to the common line.
      m.round(c.casing, [x, y + 1.14, s * 0.501], [0.145, 0.198, 0.114])
      m.post(c.casting, x, y + 1.221, s * 0.482, 0.119, 0.051, 0.039)
      m.post(c.brass, x, y + 1.335, s * 0.482, 0.044, 0.034, 0.034, 6)
      run(
        m,
        c.copper,
        0.012,
        [x, y + 1.375, s * 0.482],
        [x, y + 1.54, s * 0.466],
        [x, y + 1.71, s * 0.568],
        [x, y + 1.71, s * 0.831],
      )
      m.post(c.iron, x, y + 1.677, s * 0.831, 0.082, 0.046, 0.038, 6)
      for (const k of [-1, 1]) {
        m.post(c.iron, x + k * 0.334, y + 0.364, s * 0.528, 0.571, 0.018)
        for (const h of [0.433, 0.862]) {
          const stud = face(m, [x + k * 0.213, y + h, s * 0.498], side)
          stud.pin(c.iron, 0, 0, 0, 0.011, 0.026)
          stud.pin(c.nickel, 0, 0, 0.011, 0.025, 0.016, 6)
        }
      }
      for (const u of [-1, 1])
        for (const v of [-1, 1])
          face(m, [x + u * 0.192, y + 1.488 + v * 0.046, s * 0.562], side).pin(
            c.zinc,
            0,
            0,
            0,
            0.01,
            0.011,
            6,
          )

      m.round(c.iron, [x, y + 0.642, s * 0.556], [0.67, 0.563, 0.07], 0.032)
      m.round(c.sage, [x, y + 0.64, s * 0.519], [0.599, 0.489, 0.047], 0.022)
      m.round(c.iron, [x, y + 1.147, s * 0.536], [0.182, 0.233, 0.052])
    }
    m.axial(c.casing, [-14.12, y + 0.94, z], 0.469, 0.543)
    m.rim(c.nickel, [-14.41, y + 0.94, z], 0.366, 0.035)
    m.round(c.casting, [-14.128, y + 0.477, z], [0.45, 0.424, 0.624], 0.057)
    if (s < 0) face(m, [-14.145, y + 1.051, -0.703], Math.PI).wheel(0.222, 0.174)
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
    face(m, [gauge.x, y + gauge.h, s * gauge.z], side).dial(gauge.r, true, true)
    m.axial(c.iron, [-8.28, y + 0.64, z], 0.407, 0.36)
    m.rim(c.nickel, [-8.101, y + 0.64, z], 0.265, 0.029)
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
  // Carry the closed display on the after flat. Collar and support
  // sections are estimated, only the external silhouette is modelled.
  for (const x of [-22.254, -23.362]) {
    m.rim(c.casting, [x, -1.13, 0], 0.354, 0.034)
    m.round(c.casting, [x, y + 0.052, 0], [0.194, 0.104, 0.736])
    for (const side of [-1, 1]) {
      m.rod(c.casing, [x, y + 0.092, side * 0.264], [x, -1.406, side * 0.226], 0.052)
      m.post(c.nickel, x, y + 0.102, side * 0.317, 0.021, 0.019, 0.019, 6)
      m.rod(
        c.casting,
        [x + side * 0.023, -1.536, side * 0.23],
        [x + side * 0.023, -1.947, side * -0.228],
        0.021,
      )
    }
  }
  for (const s of [-1, 1]) {
    const z = s * 0.981
    m.block(-17.6, z, 3.94, 1.04)

    const angle = s > 0 ? 0 : Math.PI
    m.round(c.casting, [-17.18, y - 0.486, z], [2.83, 0.218, 0.608], 0.039)
    m.axial(c.sage, [-17.18, y + 0.011, z], 0.468, 2.69)
    m.axial(c.iron, [-18.974, y + 0.011, z], 0.244, 0.91)
    for (const x of [-18.49, -17.22, -17.14, -15.87]) {
      m.axial(c.casting, [x, y + 0.011, z], 0.495, 0.064)
      m.rim(c.rib, [x, y + 0.011, z], 0.493, 0.009)
      const end = face(m, [x, y + 0.011, z], x < -17.2 ? Math.PI / 2 : -Math.PI / 2)
      for (let k = 0; k < 20; k++) {
        const a = (k * Math.PI) / 10
        end.pin(c.nickel, Math.sin(a) * 0.452, Math.cos(a) * 0.452, 0.03, 0.058, 0.017, 6)
      }
    }
    for (const x of [-17.85, -16.51]) {
      for (const u of [-0.46, 0.46]) m.rim(c.nickel, [x + u, y + 0.011, z], 0.47, 0.012)
      m.round(c.casting, [x, y + 0.192, s * 0.594], [0.818, 0.307, 0.137], 0.053)
      m.round(c.rib, [x, y + 0.192, s * 0.518], [0.748, 0.267, 0.038])
      handle(m, x, y + 0.192, s * 0.499, -s, 0.238)
      for (const u of [-0.31, 0.31])
        for (const v of [-0.096, 0.096])
          face(m, [x, y + 0.192, s * 0.499], angle).pin(c.iron, u, v, 0, 0.021, 0.016, 6)
    }
    // Graph motor-room views. Overhanging drum shields with raised
    // straps, insulated pulls, dark meters and a separate end standard.
    for (const x of [-19.17, -18.31, -17.21, -15.94]) {
      m.post(c.iron, x, y + 0.554, s * 1.438, 1.09, 0.04)
      m.rod(c.casting, [x, y + 0.57, s * 1.41], [x, y + 0.57, s * 1.788], 0.047)
      m.rod(c.casting, [x, y + 0.573, s * 1.472], [x, y + 0.975, s * 1.059], 0.038)
      m.round(c.iron, [x, y + 1.02, z], [0.065, 0.072, 1.05])
      m.rod(c.black, [x, y + 0.833, s * 0.453], [x, y + 1.028, s * 0.611], 0.023)
    }
    m.axial(c.rubber, [-17.6, y + 0.833, s * 0.453], 0.027, 3.49)
    m.round(c.enamel, [-17.515, y + 1.355, s * 1.152], [3.52, 0.679, 0.636], 0.045)
    for (const base of [-18.58, -17.398]) {
      m.axial(c.enamel, [base, y + 1.33, s * 0.835], 0.306, 1.169)
      for (let k = -2; k <= 2; k++) {
        const x = base + k * 0.219
        m.axial(c.rib, [x, y + 1.33, s * 0.835], 0.314, 0.066)
        m.axial(c.enamel, [x, y + 1.33, s * 0.835], 0.319, 0.052)
        const grip = face(m, [x, y + 1.317, s * 0.519], angle)
        grip.pin(c.black, 0, 0, 0, 0.031, 0.046, 24)
        grip.pin(c.nickel, 0, 0, 0.031, 0.061, 0.025)
        grip.pin(c.rubber, 0, 0, 0.059, 0.154, 0.028, 20)
        grip.pin(c.iron, 0, 0, 0.154, 0.167, 0.024)
        m.box(c.black, [x + 0.079, y + 1.409, s * 0.538], [0.072, 0.039, 0.029])
      }
      for (const dx of [-0.373, -0.13, 0.13, 0.373]) {
        const x = base + dx
        m.post(c.casing, x, y + 1.664, s * 0.902, 0.164, 0.051)
        m.rod(c.black, [x, y + 1.811, s * 0.911], [x, y + 1.811, s * 0.739], 0.114, 0.114, 36)
        face(m, [x, y + 1.811, s * 0.739], angle).dial(0.108)
        run(
          m,
          c.insulation,
          0.021,
          [x, y + 1.81, s * 0.891],
          [x, y + 1.81, s * 1.147],
          [x, y + 1.65, s * 1.147],
        )
      }
    }
    for (const [x, h, r] of [
      [-16.8, 1.33, 0.164],
      [-16.414, 1.294, 0.143],
      [-16.033, 1.406, 0.116],
    ]) {
      m.round(c.enamel, [x + 0.122, y + 1.402, s * 0.838], [0.319, 0.784, 0.585], 0.031)
      const panel = face(m, [x + 0.122, y + h, s * 0.544], angle)
      panel.wheel(r, 0.105, c.black)
      panel.pin(c.brass, 0, -0.213, 0, 0.026, 0.036)
      m.round(c.black, [x + 0.122, y + 1.628, s * 0.542], [0.194, 0.053, 0.014])
      for (const a of [-1, 1]) panel.pin(c.nickel, a * 0.081, 1.628 - h, 0, 0.014, 0.006)
    }
    for (const x of [-19.1, -18.91, -18.72]) {
      run(
        m,
        c.insulation,
        0.025,
        [x, y + 1.056, z],
        [x, y + 0.708, z],
        [x, y + 0.708, s * 1.26],
        [x, y + 0.108, s * 1.26],
      )
      for (let k = 0; k < 6; k++) m.post(c.zinc, x, y + 0.862 + k * 0.019, z, 0.01, 0.031)
    }
    m.axial(c.casing, [-19.544, y + 0.011, z], 0.312, 0.322)
    m.rim(c.nickel, [-19.706, y + 0.011, z], 0.278, 0.023)
    m.block(-19.635, z, 0.191, 1.04)
    m.block(-20.68, s * 0.91, 1.53, 0.811)
    m.round(c.iron, [-20.68, y + 0.289, s * 0.91], [1.48, 0.56, 0.74])
    // P31 shows the horizontal opposed assembly to starboard.
    // The stowed wheel in P32 belongs on the port side.
    if (s > 0) {
      m.axial(c.sage, [-20.68, y + 0.939, 0.932], 0.31, 1.458)
      for (const dx of [-0.59, -0.451, 0, 0.451, 0.59])
        m.axial(c.iron, [-20.68 + dx, y + 0.939, 0.932], 0.337, 0.043)
      for (const a of [-1, 1]) {
        const end = face(m, [-20.68 + a * 0.728, y + 0.939, 0.932], (-a * Math.PI) / 2)
        end.pin(c.casing, 0, 0, 0, 0.047, 0.279, 40)
        end.rim(c.nickel, 0.047, 0.182, 0.016)
        end.pin(c.rib, 0, 0, 0.046, 0.094, 0.131, 32)
        for (let k = 0; k < 10; k++)
          end.pin(
            c.iron,
            0.238 * Math.cos(0.628 * k),
            0.238 * Math.sin(0.628 * k),
            0.044,
            0.065,
            0.018,
            6,
          )
      }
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
      face(m, [-20.37, y + 0.963, -0.65], angle).wheel(0.327, 0.134, c.nickel)
    }
    // Join the visible coupling to its bearing rather than carrying
    // a surface shaft through the compressor foundations.
    m.post(c.casting, -19.241, y - 0.588, z, 0.464, 0.139)
    m.round(c.casting, [-19.531, y - 0.251, z], [0.31, 0.672, 0.312])
    for (const x of [-17.85, -16.51]) {
      m.post(c.iron, x, y + 0.439, z, 0.261, 0.093)
      run(
        m,
        c.casing,
        0.058,
        [x, y + 0.666, z],
        [x, y + 0.799, z],
        [x, y + 0.799, s * 1.14],
        [x, y + 1.033, s * 1.14],
      )
      for (const h of [0.515, 0.651]) m.post(c.rib, x, y + h, z, 0.019, 0.106)
    }
  }
}
