import { ocean } from '../config/settings.ts'

// Spatial frequencies, phase rate and relative height of the open-water
// waves. Share with the vertex shader so the scope follows the same sea.
export const waves = [
  [0.44, 0.61, 0.94, 1],
  [-0.79, 1.08, 1.37, 0.53],
  [1.6, 1.95, -1.8, 0.26],
] as const

export function swellAt(x: number, z: number, time: number) {
  let height = 0
  for (const [kx, kz, rate, weight] of waves)
    height += weight * Math.sin(x * kx + z * kz + time * rate)
  return ocean.swell * height
}
