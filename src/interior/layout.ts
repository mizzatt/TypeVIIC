import {
  accommodation,
  boat,
  divisions,
  foreRoom,
  cabinSections,
  flats,
  passage,
  pressureAft,
  pressureForward,
  section,
} from '../config/dimensions.ts'

// Pressure boundary. It excludes the conning tower, frames and lining.
// Clip scaled transverse guides to the inside of the exterior. Ease the last 0.75 m into the closed ends.
export function pressureSection(x: number) {
  if (!Number.isFinite(x) || x < pressureAft || x > pressureForward) return undefined
  const [, , , , , body, centerY] = section(x)
  const cap = Math.min(x - pressureAft, pressureForward - x) / boat.pressureHull.capLength
  const fraction = 1 - Math.max(0, 1 - cap) ** 2
  const i = Math.max(
    1,
    cabinSections.findIndex((p) => p[0] >= x),
  )
  const [a, r] = cabinSections[i - 1],
    [b, t] = cabinSections[i]
  return { centerY, radius: Math.min(body - 0.05, r + ((t - r) * (x - a)) / (b - a)) * fraction }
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
  // Each flat ends at a sill, with camera damping during a step.
  const i = divisions.findIndex((d) => x < d.x)
  return flats[i < 0 ? flats.length - 1 : i]
}
// Footing on the removable boards is above the permanent side flat.
export function walkingFloor(x: number, level: Level = 'hull') {
  if (level === 'hull') {
    if (x >= foreRoom.boardAft && x <= foreRoom.boardFore) return foreRoom.boards
    if ((x >= 13.274 && x < foreRoom.boardAft) || (x > foreRoom.boardFore && x < 20.55))
      return -2.033
  }
  return floor(x, level)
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
    return x < accommodation.listening
      ? 'Radio office · Captain'
      : x < accommodation.opposite
        ? 'Listening room · Captain'
        : x < accommodation.chiefs
          ? 'Wardroom'
          : x < accommodation.stores
            ? 'Chiefs’ quarters'
            : 'Washroom · Store'
  return 'Forward compartment'
}

export const openings = divisions.map((d) => {
  const round = !!d.dish
  const w = round ? passage.round : passage.width,
    h = round ? w : passage.height
  return {
    ...d,
    round,
    w,
    h,
    y: Math.max(floor(d.x - 0.01), floor(d.x + 0.01)) + (round ? 0.91 : 0.85),
  }
})
