import { firstPerson as settings } from '../config/settings.ts'
import { Vector3, MathUtils } from 'three'
import { foreRoom, boat, instruments, passage, type ScopeId } from '../config/dimensions.ts'
import {
  floor,
  walkingFloor,
  location,
  openings,
  type Level,
  type Block,
} from '../interior/layout.ts'
import { Collision, nearOpening, type Pose } from './Collision.ts'

const start: Pose = { x: -0.07, z: -0.66, level: 'hull' }
const hatch = boat.access.hatch.x
const smooth = (u: number) => MathUtils.smoothstep(u, 0, 1)
type Link = 'lower' | 'upper' | 'rungs'
type Climb = { entryPitch: number; link: Link; t: number; to: Pose; points: Vector3[] }
type Action = { label: string; use: () => void }

export class Movement {
  pose = { ...start }
  eye = new Vector3()
  yaw = 0
  pitch = -0.105
  crouched = false
  optic?: ScopeId
  collision: Collision
  private goals = openings.map(() => 0)
  climb?: Climb
  lift = 0
  constructor(blocks: Block[]) {
    this.collision = new Collision(blocks)
    this.place(1)
  }
  get outside() {
    return ['bridge', 'deck'].includes(this.pose.level) || this.climb?.link === 'upper'
  }
  get insideView() {
    return !this.optic && (this.climb?.link === 'upper' ? this.eye.y < 3.09 : !this.outside)
  }
  get room() {
    return this.optic
      ? instruments[this.optic].station === 'control'
        ? 'Search periscope'
        : 'Attack periscope'
      : location(this.pose.x, this.pose.level)
  }
  returnInside() {
    this.climb = undefined
    this.lift = 0
    this.optic = undefined
    this.pose = { ...start }
    this.crouched = false
    this.yaw = 0
    this.pitch = -0.105
    this.place(1)
  }
  toggleCrouch() {
    if (this.optic || this.climb) return
    if (!this.crouched || this.collision.clear(this.pose, false)) this.crouched = !this.crouched
  }
  private place(dt: number) {
    const { level, x, z } = this.pose
    let h = this.crouched ? settings.crouchedEye : settings.standingEye
    const door = openings[nearOpening(this.pose, 0.52)]
    if (door && !door.round && Math.abs(z - door.z) < 0.48)
      h = Math.min(h, 1.28 + 0.29 * smooth((Math.abs(door.x - x) - 0.235) / 0.285))
    // P10: temporary boards over the upper pair, with a step down
    // to the closure faces. Stooping is independent of voluntary crouch.
    const footing = walkingFloor(x, level)
    if (level === 'hull' && x > foreRoom.aft) {
      const rise =
        smooth((x - foreRoom.boardAft + 0.16) / 0.32) *
        smooth((foreRoom.boardFore + 0.25 - x) / 0.37)

      h = Math.min(h, this.crouched ? 1.078 - 0.107 * rise : 1.419 - 0.171 * rise)
    }
    const y = footing + h
    this.eye.set(x, MathUtils.damp(this.eye.y, y, 21, dt), z)
  }
  update(forward: number, right: number, dt: number, running = false) {
    for (const [i, target] of this.goals.entries()) {
      const a = this.collision.angles[i]
      this.collision.angles[i] = a + MathUtils.clamp(target - a, -dt * 3.8, dt * 3.8)
    }
    const climb = this.climb
    if (climb) {
      climb.t = Math.min(1, climb.t + dt / 2.45)
      const { t, points, to } = climb
      this.lift = smooth(t / 0.21) * smooth((1 - t) / 0.21)
      const step = t < 0.29 ? 0 : t < 0.71 ? 1 : 2
      const u = step === 0 ? t / 0.29 : step === 1 ? (t - 0.29) / 0.42 : (t - 0.71) / 0.29
      this.eye.lerpVectors(points[step], points[step + 1], smooth(u))
      // A direct line from a starboard landing passes through the rungs.
      // Round the aft stile before centring the eye in the open throat.
      if (climb.link !== 'rungs' && step !== 1) {
        const landing = step === 0 ? this.pose : to
        if (landing.level !== 'bridge' && landing.z > 0) {
          const rail = landing.level === 'tower' ? passage.towerRailZ : passage.trunkRailZ
          const z = this.eye.z
          const around =
            smooth((z - rail + 0.27) / 0.21) *
            smooth((landing.z - z) / Math.max(0.01, landing.z - rail - 0.052))
          this.eye.x = MathUtils.lerp(this.eye.x, hatch - 0.285, around)
        }
      }
      if (climb.link === 'rungs') {
        // Finish the horizontal transfer below the top rail before rising.
        const enters = to.level === 'bridge'
        if (step === (enters ? 2 : 0)) {
          const across = smooth((enters ? u : 1 - u) / 0.62)
          this.eye.z = Math.sign(to.z) * MathUtils.lerp(1.19, 0.45, across)
          this.eye.y =
            floor(0.46, 'bridge') +
            MathUtils.lerp(
              0.907,
              settings.standingEye,
              smooth(((enters ? u : 1 - u) - 0.58) / 0.42),
            )
        }
      }
      if (t === 1) {
        this.climb = undefined
        this.pose = to
        this.crouched = false
        this.pitch = settings.landingPitch
      }
      return
    }
    if (this.optic) return
    const scale =
      ((this.crouched ? settings.crouchSpeed : running ? settings.runSpeed : settings.walkSpeed) *
        Math.min(dt, 0.15)) /
      Math.max(1, Math.hypot(forward, right))
    const a = Math.cos(this.yaw),
      b = Math.sin(this.yaw)
    this.collision.move(
      this.pose,
      (a * forward - b * right) * scale,
      (b * forward + a * right) * scale,
      this.crouched,
    )
    this.place(dt)
  }

  private ladder(link: Link, level: Level, side: number) {
    const up = floor(this.pose.x, this.pose.level) < floor(hatch, level)
    const rungs = link === 'rungs',
      x = rungs ? boat.access.rungX : hatch
    const z = rungs
      ? side * (level === 'deck' ? 1.244 : 0.45)
      : side * (level === 'bridge' ? 0.648 : 0.551)
    const to = { x, z, level }
    const low = rungs ? floor(x, 'deck') + 0.926 : floor(x, up ? this.pose.level : level) + 1.326
    const high = rungs ? floor(x, 'bridge') + 0.907 : floor(x, up ? level : this.pose.level) + 0.788
    const edge = rungs ? side * 1.19 : -0.048
    const a = new Vector3(x, low, edge),
      b = new Vector3(x, high, edge)
    this.climb = {
      entryPitch: this.pitch,
      link,
      t: 0,
      to,
      points: [
        this.eye.clone(),
        up ? a : b,
        up ? b : a,
        new Vector3(x, floor(x, level) + settings.standingEye, z),
      ],
    }
  }

  action(surface: boolean, raised?: ScopeId): Action | undefined {
    if (this.climb) return
    const { level, x, z } = this.pose
    const side = Math.sign(z) || -1
    if (this.optic)
      return {
        label: 'Leave periscope',
        use: () => {
          this.optic = undefined
        },
      }
    const ladder = (label: string, link: Link, to: Level): Action => ({
      label,
      use: () => this.ladder(link, to, side),
    })
    if (level === 'bridge' || level === 'deck') {
      if (!surface) return
      if (level === 'bridge' && Math.abs(x - hatch) < 0.665)
        return ladder('Descend to conning tower', 'upper', 'tower')
      if (Math.abs(x - boat.access.rungX) < 0.455)
        return level === 'deck'
          ? ladder('Climb to bridge', 'rungs', 'bridge')
          : ladder('Descend to deck', 'rungs', 'deck')
      return
    }
    const i = nearOpening(this.pose, 1.26),
      d = openings[i]
    if (d && Math.abs(z - d.z) < 0.87 && (d.x - x) * Math.cos(this.yaw) >= -0.05) {
      const open = !!this.goals[i]
      const direction = open ? Math.sign(this.goals[i]) : Math.sign(x - d.x)
      const dx = x - d.x
      const hinge = d.z + d.w / 2 + 0.035
      const swept = dx * direction < 0.19 && Math.hypot(dx, z - hinge) < d.w + 0.243
      if (
        !(open && d.round && !this.crouched) &&
        Math.abs(dx) >= (d.round ? 0.57 : 0.43) &&
        !swept &&
        this.collision.angles[i] === this.goals[i]
      )
        return {
          label: (open ? 'Close ' : 'Open ') + (d.round ? 'round hatch' : 'door'),
          use: () => {
            this.goals[i] = open ? 0 : (direction * Math.PI) / 2
          },
        }
    }
    const id = level === 'tower' ? 'attack' : 'search'
    if (
      raised === id &&
      Math.hypot(x - instruments[id].x, z) < 0.93 &&
      (level !== 'tower' || x < 2.04)
    )
      return {
        label: 'Look through ' + id + ' periscope',
        use: () => {
          this.optic = id
        },
      }
    if (Math.abs(x - hatch) < 0.515 && Math.abs(z) < 0.878) {
      if (level === 'hull') return ladder('Climb to conning tower', 'lower', 'tower')
      if (surface && this.pitch > -0.38)
        return ladder('Climb to bridge · look down to descend', 'upper', 'bridge')
      return ladder('Descend to control room', 'lower', 'hull')
    }
  }
  hint() {
    if (this.climb) return 'On ladder'
    if (this.pose.level === 'bridge')
      return 'Side rungs by the rear platform · hatch between scopes'
    if (this.pose.level === 'deck') return 'Return via the rungs beside the tower'
    if (this.pose.level === 'tower' && this.pose.x < 1.98) return 'Attack station · ladder forward'
    const i = nearOpening(this.pose, 1.24),
      d = openings[i]
    if (d && (d.x - this.pose.x) * Math.cos(this.yaw) > 0) {
      if (!this.goals[i]) return 'Move closer to the door'
      if (d.round && !this.crouched) return 'Tap Ctrl to pass the round hatch'
    }
    if (this.pose.level === 'hull' && Math.abs(this.pose.x - 3.85) < 0.82)
      return 'Search station · select Forward at Periscope depth'
    return this.crouched
      ? 'Crouching · tap Ctrl to stand'
      : 'WASD to walk · Shift to run · click to look'
  }
}
