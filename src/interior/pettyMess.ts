import { pettyMess as plan } from '../config/dimensions.ts'
import { c, Compartment } from './Compartment.ts'
import { galley } from './cabins.ts'
import { bag, pad } from './foreBerths.ts'
import { books, locker, signs } from './joinery.ts'
import { floor } from './layout.ts'

const deck = floor(plan.partitions[0])

// P23/24 show bright ladder-like guards on the upper berths, with the
// lower seats open to the passage. Bedding stays inside the metal lands.
function berth(m: Compartment, x: number, s: number, tier: number, k: number) {
  const y = deck + plan.tiers[tier],
    z = s * 0.833
  const head = k % 2 ? 1 : -1
  m.round(c.trim, [x, y - 0.035, z], [1.748, 0.07, 0.623], 0.009)
  m.round(c.planks, [x, y - 0.018, s * 0.534], [1.738, 0.089, 0.038], 0.006)
  pad(m, c.ticking, [x, y + 0.054, z], [1.717, 0.107, 0.53], k)
  pad(m, c.linen, [x + head * 0.658, y + 0.169, z], [0.352, 0.136, 0.449], k)
  const l = 1.187 + 0.044 * (k % 4)
  pad(
    m,
    [c.wool, c.navy, c.blanket][k % 3],
    [x - head * (0.833 - l / 2), y + 0.141, z],
    [l, 0.076, 0.521],
    k + 6,
  )
  pad(
    m,
    k % 3 === 1 ? c.canvas : c.ticking,
    [x + head * (l - 0.935), y + 0.192, z],
    [0.179, 0.033, 0.513],
    k,
  )
  if (!tier) {
    // Small personal rack against the lining, clear of the pillows.
    const u = x - head * 0.59
    m.box(c.trim, [u, y + 0.303, s * 1.058], [0.39, 0.024, 0.165])
    for (const a of signs)
      m.box(c.planks, [u + a * 0.183, y + 0.393, s * 1.058], [0.022, 0.167, 0.164])
    m.axial(c.brass, [u, y + 0.38, s * 0.98], 0.007, 0.366)
    books(m, u - 0.15, y + 0.315, s * 1.061, 4 + (k % 5))
    return
  }
  for (const h of [0.025, 0.236]) m.axial(c.nickel, [x, y + h, s * 0.531], 0.013, 1.706)
  for (let i = -5; i <= 5; i++) {
    const u = x + i * 0.168
    m.post(c.nickel, u, y + 0.022, s * 0.531, 0.214, 0.009)
    if (Math.abs(i) === 5) {
      m.post(c.iron, u, y - 0.101, s * 0.531, 0.152, 0.019)
      m.post(c.brass, u, y - 0.105, s * 0.531, 0.027, 0.021)
      m.rod(c.iron, [u, y + 0.234, s * 0.531], [u, y + 0.683, s * 0.806], 0.016)
    }
  }
}

export function aftQuarters(m: Compartment) {
  galley(m)
  for (const s of signs) {
    const [aft, , fore] = plan.partitions
    const mid = (aft + fore) / 2,
      length = fore - aft
    const z = s * plan.outboard
    m.box(c.board, [mid, deck + 0.886, z], [length, 1.772, 0.025])
    for (const x of plan.partitions) {
      m.box(c.oak, [x, deck + 0.896, s * 0.837], [0.037, 1.792, 0.651])
      m.round(c.trim, [x, deck + 0.899, s * 0.514], [0.053, 1.798, 0.034], 0.008)
    }
    for (let j = 0; j < 2; j++) {
      const x = (plan.partitions[j] + plan.partitions[j + 1]) / 2
      locker(m, x, deck + 0.157, s * 0.572, 1.743, 0.31, 0.559, 3)
      locker(m, x, deck + 1.658, s * 0.858, 1.743, 0.278, 0.278, 3)
      m.block(x, (s * (plan.inboard + plan.outboard)) / 2, 1.785, plan.outboard - plan.inboard)
      for (let i = 0; i < 2; i++) berth(m, x, s, i, 2 * j + i + (s > 0 ? 4 : 0))
      // Folded mess boards and retaining straps under the upper racks.
      m.round(c.board, [x, deck + 1.013, s * 0.844], [1.241, 0.047, 0.472], 0.012)
      for (const a of signs) {
        m.box(c.leather, [x + a * 0.471, deck + 0.976, s * 0.844], [0.04, 0.028, 0.51])
        m.box(c.brass, [x + a * 0.471, deck + 0.999, s * 0.589], [0.052, 0.069, 0.013])
      }
    }
    // Enclose the shoulder between the overhead boxes and the duct.
    m.box(c.enamel, [mid, deck + 1.806, s * 0.897], [length + 0.04, 0.022, 0.558])
  }
  // Personal sea bag on a made-up lower bunk.
  bag(m, -4.716, deck + 0.556, 0.824, 3)
  // Folded spare work clothes on the opposite berth.
  for (let i = 0; i < 3; i++)
    pad(
      m,
      [c.navy, c.canvas, c.wool][i],
      [-3.105 + i * 0.011, deck + 0.585 + i * 0.054, -0.787],
      [0.337, 0.056, 0.304],
      i + 4,
    )
}
