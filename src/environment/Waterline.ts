import * as T from 'three'
import { boat, section } from '../config/dimensions.ts'
import { attackScope, dive } from '../config/settings.ts'
import type { DiveController } from '../simulation/DiveController.ts'

const ramp = T.MathUtils.smoothstep
const length = boat.length
const samples = 160
const sections = Array.from({ length: samples }, (_, i) =>
  section(length * ((i + 0.5) / samples - 0.5)),
)
function strip(data: Uint8Array) {
  const map = new T.DataTexture(data, data.length / 4, 1)
  map.magFilter = map.minFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}

// Project the mean water plane into the pitched vessel. Approximate the
// lateral footprint from the existing casing, saddle and bridge dimensions.
// The same samples drive the shader and the particle launch positions.
export class Waterline {
  private contact = new Uint8Array(samples * 4)
  private history = new Uint8Array(4 * 192)
  private lastDistance = 0
  private previousY = 0
  private previousPitch = 0
  readonly profile = strip(this.contact)
  readonly trail = strip(this.history)
  readonly sources = new T.Vector4()
  readonly scope = new T.Vector2()
  readonly points = sections.map(() => new T.Vector4())
  get fraction() {
    return this.lastDistance % 1
  }
  update(sim: DiveController, dt: number) {
    const { distance, speed, pitch, y } = sim
    const c = Math.cos(pitch),
      s = Math.sin(pitch)
    const drive = speed / dive.speeds.Surface
    let bow = 0,
      stern = 0,
      bridge = 0
    for (let i = 0; i < samples; i++) {
      const [wx, beam, deck, roof, keel] = sections[i]
      const x = c * wx - s * y
      const h = -wx * s - y * c
      const hull = ramp(h - keel, -0.25, 0.22) * (1 - ramp(h - roof, -0.14, 0.42))
      const taper =
        ramp(x, boat.bridge.aft - 0.25, 0) *
        (1 - ramp(x, boat.bridge.front - 0.5, boat.bridge.front + 0.2))
      const tower =
        taper *
        ramp(h, roof - 0.3, roof + 0.25) *
        (1 - ramp(h, boat.bridge.top - 0.35, boat.bridge.top + 0.3))
      const width = T.MathUtils.lerp(beam, deck, ramp(h, -0.5, roof - 0.16))
      const edge = T.MathUtils.lerp(
        width,
        boat.bridge.beam * 0.5 * taper,
        ramp(h, roof, roof + 0.48),
      )
      const active = Math.max(hull, tower)
      const velocity =
        dt > 0 ? Math.abs(y - this.previousY + wx * (pitch - this.previousPitch)) / dt : 0
      const churn = active * ramp(velocity, 0.12, 1.7)
      const index = i * 4
      this.contact[index] = edge * 64
      this.contact[index + 1] = active * 255
      this.contact[index + 2] = churn * 255
      this.contact[index + 3] = tower * 255
      this.points[i].set(wx, edge, active, churn)
      if (wx > length / 2 - 3) bow = Math.max(bow, hull)
      if (wx < -length / 2 + 6) stern = Math.max(stern, hull)
      bridge = Math.max(bridge, tower)
    }
    this.previousPitch = pitch
    this.previousY = y
    const mastLevel = (-y - s * attackScope.x) / c
    this.scope.set(
      c * attackScope.x - s * mastLevel,
      ramp(mastLevel, boat.bridge.top, boat.bridge.top + 1) *
        (1 - ramp(mastLevel, attackScope.top - 0.12, attackScope.top + 0.18)),
    )
    this.sources.set(bow * drive, stern * drive, bridge * drive, this.scope.y * drive)
    // One metre per texel. Old foam stays in the water when a source disappears.
    const steps = Math.min(
      this.history.length / 4,
      Math.max(0, Math.floor(distance) - Math.floor(this.lastDistance)),
    )
    if (steps > 0) {
      this.history.copyWithin(4 * steps, 0)
      for (let i = 0; i < steps; i++)
        for (let j = 0; j < 4; j++)
          this.history[4 * i + j] = Math.round(255 * this.sources.getComponent(j))
      this.trail.needsUpdate = true
    }
    this.lastDistance = distance
    this.profile.needsUpdate = true
  }
  dispose() {
    this.profile.dispose()
    this.trail.dispose()
  }
}
