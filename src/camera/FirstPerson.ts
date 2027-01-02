import { PerspectiveCamera, Quaternion, Vector3, MathUtils, type Object3D } from 'three'
import { instruments, scopeTop } from '../config/dimensions.ts'
import { camera, firstPerson as settings } from '../config/settings.ts'
import type { Movement } from '../player/Movement.ts'
import type { DiveController } from '../simulation/DiveController.ts'

export class FirstPerson {
  view = new PerspectiveCamera(settings.verticalFov, 1, settings.near, camera.far)
  private readonly balance = new Quaternion()
  private readonly transverse = new Vector3(0, 0, 1)
  private opticalYaw = 0
  private opticalPitch = 0
  resize(width: number, height: number) {
    this.view.aspect = width / height
    this.view.updateProjectionMatrix()
  }
  look(w: Movement, dx: number, dy: number) {
    if (w.optic) {
      this.opticalYaw = MathUtils.clamp(this.opticalYaw + dx * 0.001, -0.36, 0.36)
      this.opticalPitch = MathUtils.clamp(this.opticalPitch - dy * 0.001, -0.17, 0.17)
    } else {
      w.yaw += dx * settings.sensitivity
      w.pitch = MathUtils.clamp(w.pitch - dy * settings.sensitivity, -1.47, 1.47)
    }
  }
  follow(w: Movement, boat: Object3D, sim: DiveController) {
    const v = this.view
    v.layers.set(w.insideView ? 1 : 0)
    // Keep the view through both sides of the opening for the entire
    // transfer, including the opening and closing portions of the lift.
    if (w.climb?.link === 'upper') {
      v.layers.enable(0)
      v.layers.enable(1)
    }
    const fov = w.optic ? settings.opticalFov : settings.verticalFov
    if (v.fov !== fov) {
      v.fov = fov
      v.updateProjectionMatrix()
    }
    if (w.optic) {
      const scope = instruments[w.optic]
      v.position.set(
        scope.x + scope.glassX,
        scopeTop(scope, sim.extension(w.optic)) - scope.windowDrop,
        0,
      )
      v.rotation.set(this.opticalPitch, -Math.PI / 2 - this.opticalYaw, 0, 'YXZ')
    } else {
      this.opticalPitch = this.opticalYaw = 0
      v.position.copy(w.eye)
      let pitch = w.pitch
      if (w.climb?.link === 'upper') {
        // Guide the initial gaze through the opening without overwriting
        // mouse input received on the ladder or changing the visitor's yaw.
        const { entryPitch, to, t } = w.climb
        const direction = to.level === 'bridge' ? 1 : -1
        const target = direction * Math.max(settings.hatchPitch, direction * entryPitch)
        const gaze = MathUtils.clamp(target + w.pitch - entryPitch, -1.47, 1.47)
        pitch = MathUtils.lerp(t < 0.5 ? w.pitch : settings.landingPitch, gaze, w.lift)
      }
      v.rotation.set(pitch, -Math.PI / 2 - w.yaw, 0, 'YXZ')
      // Partially hold the gaze level as the hull trims. Apply about the
      // boat's transverse axis so looking abeam produces roll, not nod.
      if (w.insideView && sim.planeCue) {
        const cue = sim.planeCue
        const settle = Math.sin(2 * Math.PI * sim.progress)
        const angle = -0.54 * sim.pitch * Math.abs(cue) + 0.029 * cue * settle
        v.quaternion.premultiply(this.balance.setFromAxisAngle(this.transverse, angle))
      }
    }
    // Both eye and gaze are local. Apply the same parent pose once, after movement.
    v.position.applyQuaternion(boat.quaternion).add(boat.position)
    v.quaternion.premultiply(boat.quaternion)
  }
}
