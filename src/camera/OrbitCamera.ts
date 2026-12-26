import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { camera as c } from '../config/settings'

import { focusOffset, safeRadius } from './framing'

export interface CameraRig {
  view: T.PerspectiveCamera
  update(depth: number, dt: number): void
  resize(width: number, height: number): void
  reset(): void
  dispose(): void
}

export class OrbitCamera implements CameraRig {
  view = new T.PerspectiveCamera(c.verticalFov, 1, c.near, c.far)
  private orbitEye = new T.PerspectiveCamera()
  private controls: OrbitControls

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
  update(depth: number, dt: number) {
    this.controls.maxPolarAngle = Math.PI / 2 + T.MathUtils.smoothstep(depth, 0, 20) * 1.53
    this.controls.update(dt)
    const pos = this.view.position.copy(this.orbitEye.position)
    const radius = pos.length()
    pos.normalize()
    const offset = focusOffset(pos.x, radius)
    pos.multiplyScalar(Math.max(radius, safeRadius(pos.x, pos.y, pos.z, offset)))
    pos.x += offset
    pos.y += c.target[1] - depth
    this.view.quaternion.copy(this.orbitEye.quaternion)
  }
  dispose() {
    this.controls.dispose()
  }
}
