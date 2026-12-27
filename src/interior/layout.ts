import {
  boat,
  divisions,
  passage,
  pressureAft,
  pressureForward,
  section,
} from '../config/dimensions.ts'

// Pressure boundary. It excludes the conning tower, frames and lining.
// Use a small inset from the faired body and piecewise linear dished ends.
export function pressureSection(x: number) {
  if (!Number.isFinite(x) || x < pressureAft || x > pressureForward) return undefined
  const [, , , , , body, centerY] = section(x)
  const cap = Math.min(x - pressureAft, pressureForward - x) / boat.pressureHull.capLength
  const fraction = Math.min(1, 1.8 * cap, 0.4 + 0.6 * cap)
  return { centerY, radius: (body - 0.05) * fraction }
}

// Six rooms within three pressure divisions. Extents at the passage axes.
const [motor, diesel, after, fore, bow] = divisions
// The galley shares the aft accommodation zone. Batteries lie below quarters.
export const compartments = [
  { id: 'aft-torpedo-and-motors', aft: pressureAft, forward: motor.x },
  { id: 'diesels', aft: motor.x, forward: diesel.x },
  { id: 'galley-and-aft-quarters', aft: diesel.x, forward: after.x },
  { id: 'control', aft: after.x, forward: fore.x },
  { id: 'forward-quarters-and-radio', aft: fore.x, forward: bow.x },
  { id: 'forward-torpedoes', aft: bow.x, forward: pressureForward },
] as const

// Retain the estimated common centre through the pressure crown.
const { x, z, radius } = boat.access.hatch
const crown = pressureSection(x)!
export const bridgeLink = {
  upper: { x, y: boat.bridge.platform, z, radius },
  lower: { x, y: crown.centerY + Math.sqrt(crown.radius ** 2 - z ** 2), z },
  destination: compartments.find((c) => c.id === 'control')!,
}

export type Level = 'hull' | 'tower' | 'bridge' | 'deck'
export type Block = { x: number; z: number; length: number; width: number; level: Level }
export function floor(x: number, level: Level = 'hull') {
  if (level === 'deck') return section(x)[3]
  if (level === 'bridge') return boat.bridge.platform
  if (level === 'tower') return passage.towerFloor
  // Short rises between the machinery flats, battery flats and timber false deck.
  return -2.27 + 0.13 * ramp(x, diesel.x) + 0.17 * ramp(x, -6.1) + 0.075 * ramp(x, bow.x)
}
function ramp(x: number, at: number) {
  return Math.min(1, Math.max(0, (x - at + 0.32) / 0.64))
}
export function location(x: number, level: Level) {
  if (level === 'deck') return x > 5 ? 'Foredeck' : x < -2 ? 'Afterdeck' : 'Main deck'
  if (level === 'bridge') return x < 0 ? 'Rear platform' : 'Open bridge'
  if (level === 'tower') return 'Conning tower'
  if (x < motor.x) return x < -19.8 ? 'Aft compartment' : 'Electric motors'
  if (x < diesel.x) return 'Diesel engine room'
  if (x < after.x) return x < -5.9 ? 'Galley' : 'Petty officers’ quarters'
  if (x < fore.x) return 'Control room'
  if (x < bow.x)
    return x < 8.62 ? 'Radio & listening rooms' : x < 10.7 ? 'Wardroom' : 'Chiefs’ quarters'
  return 'Forward compartment'
}

export const openings = divisions.map((d) => {
  const round = !!d.dish
  const w = round ? passage.round : passage.width,
    h = round ? w : passage.height
  return { ...d, round, w, h, y: floor(d.x) + (round ? 0.91 : 0.89) }
})
