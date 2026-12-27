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
    m.round(c.sage, [-11.15, y + 1.14, z], [5.19, 0.3, 0.85])
    m.axial(c.iron, [-11.23, y + 1.52, s * 1.13], 0.145, 5.33)
    m.axial(c.nickel, [-11.1, y + 1.18, s * 0.555], 0.033, 5.17)
    for (let i = 0; i < 6; i++) {
      const x = -13.18 + i * 0.801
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
    m.axial(c.iron, [-8.28, y + 0.64, z], 0.407, 0.36)
    m.rim(c.nickel, [-8.06, y + 0.64, z], 0.265, 0.029)
  }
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
    for (let i = 0; i < 5; i++) {
      const x = -19 + i * 0.68
      m.round(c.sage, [x, y + 1.186, s * 1.165], [0.653, 0.692, 0.421])
      m.round(c.iron, [x, y + 1.192, s * 0.948], [0.56, 0.617, 0.058])
      for (let j = 0; j < 7; j++)
        m.box(c.nickel, [x, y + 1.018 + j * 0.055, s * 0.915], [0.483, 0.02, 0.015])
    }
    m.block(-20.68, s * 0.91, 1.53, 0.811)
    m.round(c.iron, [-20.68, y + 0.289, s * 0.91], [1.48, 0.56, 0.74])
    for (const x of [-21.04, -20.37]) {
      m.post(c.casing, x, y + 0.54, s * 0.91, 0.732, 0.274)
      m.post(c.nickel, x, y + 1.265, s * 0.91, 0.068, 0.287)
    }
    m.axial(c.iron, [-21.43, y + 0.253, s * 0.805], 0.103, 4.1)
  }
}
