import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { camera as c, dive, immersionDepth } from '../config/settings'

import { followOrbit } from './framing'
import type { DiveController } from '../simulation/DiveController'

export interface CameraRig {
  view: T.PerspectiveCamera
  update(sim: DiveController, dt: number): void
  resize(width: number, height: number): void
  reset(): void
  dispose(): void
}

export class OrbitCamera implements CameraRig {
  view = new T.PerspectiveCamera(c.verticalFov, 1, c.near, c.far)
  private orbitEye = new T.PerspectiveCamera()
  private controls: OrbitControls

  private polar = new T.Spherical()
  private atDefault = true
  constructor(canvas: HTMLCanvasElement) {
    this.controls = new OrbitControls(this.orbitEye, canvas)
    Object.assign(this.controls, {
      enableDamping: true,
      dampingFactor: 0.095,
      enablePan: false,
      minDistance: c.minRadius,
      maxDistance: c.maxRadius,
      rotateSpeed: 0.53,
      zoomSpeed: 0.81,
    })
    this.controls.addEventListener('start', () => (this.atDefault = false))
    this.reset()
  }
  enable(on: boolean) {
    this.controls.enabled = on
  }
  resize(width: number, height: number) {
    this.view.aspect = width / height
    this.view.fov = Math.max(
      c.verticalFov,
      (2 * Math.atan(0.355 / this.view.aspect) * 180) / Math.PI,
    )
    this.view.updateProjectionMatrix()
    this.orbitEye.fov = this.view.fov
    this.orbitEye.aspect = this.view.aspect
    this.orbitEye.updateProjectionMatrix()
    if (this.atDefault) this.reset()
  }
  reset() {
    const orbit = this.controls
    orbit.enableDamping = false
    orbit.update()
    orbit.target.set(0, 0, 0)
    const distance = T.MathUtils.clamp((78 * 1.65) / this.view.aspect, 60, 93)
    this.orbitEye.position
      .setFromSphericalCoords(distance, Math.PI / 2 - c.elevation, c.azimuth)
      .add(orbit.target)
    orbit.update()
    orbit.enableDamping = true
    this.atDefault = true
  }
  update(sim: DiveController, dt: number) {
    const { depth, x, pitch } = sim
    this.controls.maxPolarAngle = Math.PI / 2 + T.MathUtils.smoothstep(depth, 0, 20) * 1.53
    this.controls.update(dt)
    const pos = this.view.position.copy(this.orbitEye.position)
    // Only adjust the rendered orbit. Preserve the user's requested angles.
    const radius = pos.length()
    const polar = this.polar.setFromVector3(pos)
    const immersion = T.MathUtils.smoothstep(depth, 0, immersionDepth)
    const below = T.MathUtils.smoothstep(depth, immersionDepth, dive.depths.Submerged)
    const cap = Math.asin(Math.min(1, Math.max(0, depth - c.target[1] - 2) / radius))
    const elevation = Math.PI / 2 - polar.phi
    const bias = 0.083 * immersion * (1 - below) * Math.cos(elevation)
    const angle = T.MathUtils.lerp(elevation - bias, Math.min(elevation, cap), below)
    polar.phi = Math.PI / 2 - angle
    pos.setFromSpherical(polar)
    followOrbit(pos, depth, x, pitch)
    this.view.quaternion.copy(this.orbitEye.quaternion)
    this.view.rotateX(elevation - angle)
  }
  dispose() {
    this.controls.dispose()
  }
}
