import { dive, ocean } from '../config/settings.ts'

export type Mode = keyof typeof dive.depths
export const modes = Object.keys(dive.depths) as Mode[]
export type State = Mode | 'Submerging' | 'Surfacing'
const smooth = (u: number) => u * u * (3 - 2 * u)
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const level = (d: number) => Math.sqrt(d + 4)

export class DiveController {
  #mode: Mode = 'Surface'
  #target: Mode = 'Surface'
  #elapsed = 0
  #duration = 0
  #time = 0
  #distance = 0
  get mode() {
    return this.#mode
  }
  get target() {
    return this.#target
  }
  get busy() {
    return this.mode !== this.target
  }
  get time() {
    return this.#time
  }
  get distance() {
    return this.#distance
  }
  // Rebase the whole scene together to preserve precision on long runs.
  get x() {
    return this.distance % dive.originInterval
  }
  get duration() {
    return this.#duration
  }
  get progress() {
    return this.busy ? this.#elapsed / this.duration : 1
  }
  get state(): State {
    if (!this.busy) return this.mode
    return this.change > 0 ? 'Submerging' : 'Surfacing'
  }
  private get change() {
    return dive.depths[this.target] - dive.depths[this.mode]
  }
  get depth() {
    if (!this.busy || !this.#elapsed) return dive.depths[this.mode]
    // Interpolate in a shallower gradient near the surface for longer crossings.
    const from = level(dive.depths[this.mode]),
      to = level(dive.depths[this.target])
    return mix(from, to, smooth(this.progress)) ** 2 - 4
  }
  get speed() {
    return mix(dive.speeds[this.mode], dive.speeds[this.target], smooth(this.progress))
  }
  private get swell() {
    return 1 - smooth(Math.min(1, this.depth / dive.depths.Periscope))
  }
  get y() {
    return -this.depth + this.swell * ocean.heave * Math.sin(this.time * 0.84)
  }
  get roll() {
    return this.swell * ocean.roll * Math.sin(this.time * 0.77)
  }
  get pitch() {
    const amplitude = Math.min(dive.maxPitch, 0.12 + Math.abs(this.change) * 0.0028)
    const trim = -Math.sign(this.change) * amplitude * Math.sin(Math.PI * this.progress) ** 2
    return trim + this.swell * ocean.pitch * Math.sin(this.time * 0.56)
  }
  request(mode: Mode) {
    if (this.busy || this.mode === mode || !modes.includes(mode)) return false
    this.#target = mode
    this.#elapsed = 0
    const range = Math.abs(level(dive.depths[mode]) - level(dive.depths[this.mode]))
    this.#duration = dive.minimumSeconds + dive.secondsPerRootMetre * range
    return true
  }
  update(seconds: number) {
    if (!(seconds > 0) || !Number.isFinite(seconds)) return
    this.#time += seconds
    if (this.busy) {
      const dt = Math.min(seconds, this.duration - this.#elapsed)
      // Exact integral of smoothstep keeps forward travel frame-rate independent.
      const integral = (u: number) => u ** 3 * (1 - u / 2)
      const start = integral(this.progress)
      this.#elapsed += dt
      const delta = dive.speeds[this.target] - dive.speeds[this.mode]
      this.#distance +=
        dt * dive.speeds[this.mode] + delta * this.duration * (integral(this.progress) - start)
      if (this.#elapsed >= this.duration - 1e-9) this.#mode = this.target
      seconds -= dt
    }
    this.#distance += seconds * dive.speeds[this.mode]
  }
}
