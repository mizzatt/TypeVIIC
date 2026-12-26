import { boat, pressureAft, pressureForward, section } from '../config/dimensions.ts'

// Reference geometry only. It excludes the conning tower, frames and lining.
// Use a small inset from the faired body and piecewise linear dished ends.
export function pressureSection(x: number) {
  if (!Number.isFinite(x) || x < pressureAft || x > pressureForward) return undefined
  const [, , , , , body, centerY] = section(x)
  const cap = Math.min(x - pressureAft, pressureForward - x) / boat.pressureHull.capLength
  const fraction = Math.min(1, 1.8 * cap, 0.4 + 0.6 * cap)
  return { centerY, radius: (body - 0.05) * fraction }
}

// Longitudinal planning zones, not independent watertight compartments.
// The galley shares the aft accommodation zone. Batteries lie below quarters.
export const compartments = [
  { id: 'aft-torpedo-and-motors', aft: pressureAft, forward: -15.1 },
  { id: 'diesels', aft: -15.1, forward: -7.7 },
  { id: 'galley-and-aft-quarters', aft: -7.7, forward: -1.9 },
  { id: 'control', aft: -1.9, forward: 5.7 },
  { id: 'forward-quarters-and-radio', aft: 5.7, forward: 13.2 },
  { id: 'forward-torpedoes', aft: 13.2, forward: pressureForward },
] as const

// Provisional link through the enclosed conning tower. The lower connection
// reserves a position on the pressure crown only. No lower opening is cut.
const { x, z, radius } = boat.access.hatch
const crown = pressureSection(x)!
export const bridgeLink = {
  upper: { x, y: boat.bridge.platform, z, radius },
  lower: { x, y: crown.centerY + Math.sqrt(crown.radius ** 2 - z ** 2), z },
  destination: compartments.find((c) => c.id === 'control')!,
}
