import { dive } from '../config/settings.ts'

export type Mode = 'Surface' | 'Submerged'
export type State = Mode | 'Submerging' | 'Surfacing'

export class DiveController {
  #state: State = 'Surface'
  #elapsed = 0
  get state() {
    return this.#state
  }
  get busy() {
    return this.state === 'Submerging' || this.state === 'Surfacing'
  }
  get depth() {
    if (!this.busy) return this.state === 'Surface' ? 0 : dive.depth
    const t = this.#elapsed / dive.seconds
    const u = this.state === 'Submerging' ? t : 1 - t
    // Linger near the waterline, then accelerate into open water.
    return dive.depth * Math.min(1, u ** 3 * (4 - 3 * u))
  }
  request(mode: Mode) {
    if (this.busy || this.state === mode) return false
    this.#elapsed = 0
    this.#state = mode === 'Surface' ? 'Surfacing' : 'Submerging'
    return true
  }
  update(seconds: number) {
    if (!this.busy || !(seconds > 0)) return
    this.#elapsed += seconds
    if (this.#elapsed >= dive.seconds - 1e-9)
      this.#state = this.state === 'Submerging' ? 'Submerged' : 'Surface'
  }
}
