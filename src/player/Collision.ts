import { firstPerson } from '../config/settings.ts'
import { accommodation, foreRoom, boat, section } from '../config/dimensions.ts'
import { type Block, type Level, floor, openings, pressureSection } from '../interior/layout.ts'

export type Pose = { level: Level; x: number; z: number }
export const radius = 0.143
export const doorReach = 0.24
export function nearOpening(p: Pose, reach = doorReach) {
  return p.level === 'hull' ? openings.findIndex((d) => Math.abs(p.x - d.x) < reach) : -1
}

function onDeck(x: number, z: number) {
  // Reserve the narrow extremities for the leads. Keep clear of the low aerials.
  if (x < -28 || x > 28.48 || z > section(x)[2] - (x >= -5.3 && x <= 10.74 ? 0.219 : 0.165))
    return false
  if (x > -25.75 && x < -15 && z > 0.309) return false
  if (x > 16.7 && z < 0.198) return false
  if ((x > 6.22 && x < 9.17 && z < 0.977) || (x >= 9.17 && x < 11.95 && z < 0.263)) return false
  if (x < -2.72 || x > 5.8) return true
  // Walk the flared casing, including the step banks and returning grab rails.
  if (x < -0.3) return z > 0.81
  if (x < 0.74) return z > 1.079
  if (x < 1.24) return z > 1.079 + (x - 0.74) * 0.6
  if (x < 3.58) return z > 1.38
  if (x < 4.6) return z > 1.38 - (x - 3.58) * 0.52
  return z > 0.68 - (x - 4.6) * 0.32
}

function onBridge(x: number, z: number) {
  if (x < 0)
    return (
      (Math.hypot(x + 1, z) < 0.975 || (x > -0.51 && z < 0.598)) &&
      Math.hypot(x + 1, z) > 0.427 &&
      z > 0.235
    )
  if (x < 0.91) return z < 0.608
  if (z > (x < 1.23 ? 0.69 : 0.819) || x > 2.91) return false
  if (x > 2.84 && z < 0.39) return false
  return Math.hypot(x - 1.5, z) > 0.406 && Math.hypot(x - boat.access.hatch.x, z) > 0.52
}

// Discs on walkable flats. Door leaves use the same hinge and signed swing as the visual.
export class Collision {
  angles = openings.map(() => 0)
  readonly blocks: Block[]
  constructor(blocks: Block[]) {
    this.blocks = blocks
  }
  clear(p: Pose, crouched: boolean) {
    const { x, z, level } = p,
      side = Math.abs(z)
    if (level === 'deck') return onDeck(x, side)
    if (level === 'bridge') return onBridge(x, side)
    if (level === 'tower') {
      if (((x - 2.09) / 1.193) ** 2 + (side / 0.675) ** 2 >= 1) return false
    } else {
      if (x < -21.69 || x > foreRoom.limit) return false
      if (x >= foreRoom.boardAft && x <= foreRoom.boardFore && side > 0.177) return false
      const s = pressureSection(x)!
      if (side > Math.min(1.54, s.radius - 0.53)) return false
      const dy =
        floor(x) + (crouched ? firstPerson.crouchedHeight : firstPerson.standingHeight) - s.centerY
      if (Math.hypot(side + radius, dy) > s.radius - 0.18) return false
      for (const [i, d] of openings.entries()) {
        const dx = x - d.x,
          a = this.angles[i]
        // Keep enough distance to see a shut door and the high sill of a round one.
        if (
          (Math.abs(a) < 1.56 || (d.round && !crouched)) &&
          Math.abs(dx) < (d.round ? 0.57 : 0.43)
        )
          return false
        if (Math.abs(dx) < doorReach) {
          if (Math.abs(z - d.z) > d.w / 2 - radius - 0.029) return false
        }
        if (Math.abs(dx) < 1.12) {
          const dz = z - d.z - d.w / 2 - 0.035
          const across = dx * Math.cos(a) - dz * Math.sin(a)
          const along = dx * Math.sin(a) + dz * Math.cos(a)
          if (Math.abs(across) < 0.206 && along > -d.w - 0.188 && along < 0.132) return false
        }
      }
    }
    return !this.blocks.some(
      (b) =>
        b.level === level &&
        Math.hypot(
          Math.max(0, Math.abs(x - b.x) - b.length / 2),
          Math.max(0, Math.abs(z - b.z) - b.width / 2),
        ) < radius,
    )
  }
  move(p: Pose, dx: number, dz: number, crouched: boolean) {
    const n = Math.ceil(Math.hypot(dx, dz) / 0.035)
    for (let i = 0; i < n; i++) {
      let z = p.z + dz / n
      const x = p.x + dx / n
      if (
        p.level === 'bridge' &&
        x > 0.32 &&
        x < 1.41 &&
        Math.abs(dz) < Math.abs(dx) * 0.4 &&
        Math.abs(z) > 0.46
      )
        z = Math.sign(z) * Math.max(0.46, Math.abs(z) - Math.abs(dx) / n)
      if (p.level === 'deck' && x > 0.65 && x < 3.9 && Math.abs(dz) < 0.35 * Math.abs(dx)) {
        // Side-step around the handrail as the deck narrows.
        const limit = section(x)[2] - 0.23
        z = Math.sign(z) * Math.min(limit, Math.abs(z) + (Math.abs(dx) / n) * 0.83, 1.396)
      }
      // Help shoulders line up as the visitor walks towards an open coaming.
      const j = nearOpening(p, 1.34),
        d = openings[j]
      // Approaching the port-offset throat from the wardroom, stay
      // in the passage until the captain's jamb is behind the shoulder.
      const guide = d?.frame === 50.5 && p.x > accommodation.captain - 0.19 ? -0.118 : d?.z
      if (
        d &&
        guide !== undefined &&
        Math.abs(guide - z) < 0.53 &&
        (d.x - p.x) * dx > 0 &&
        Math.abs(dz) < Math.abs(dx) * 0.45
      )
        z += Math.sign(guide - z) * Math.min((Math.abs(dx) * 1.4) / n, Math.abs(guide - z))
      if (
        d?.round &&
        Math.abs(p.x - d.x) < 0.64 &&
        Math.abs(p.x - d.x) > 0.29 &&
        (p.x - d.x) * dx > 0 &&
        Math.abs(dz) < Math.abs(dx) * 0.45 &&
        Math.abs(p.z - d.z) < 0.28
      )
        z += Math.sign(-0.157 - z) * Math.min((Math.abs(dx) * 1.4) / n, Math.abs(z + 0.157))
      if (this.clear({ ...p, z }, crouched)) p.z = z
      if (this.clear({ ...p, x }, crouched)) p.x = x
    }
  }
}
