import { PerspectiveCamera, MathUtils, type Object3D } from 'three'
import { instruments, scopeTop } from '../config/dimensions.ts'
import { camera, firstPerson as settings } from '../config/settings.ts'
import type { Movement } from '../player/Movement.ts'
import type { DiveController } from '../simulation/DiveController.ts'

export class FirstPerson {
  view = new PerspectiveCamera(settings.verticalFov, 1, settings.near, camera.far)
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
      v.rotation.set(w.pitch, -Math.PI / 2 - w.yaw, 0, 'YXZ')
    }
    // Both eye and gaze are local. Apply the same parent pose once, after movement.
    v.position.applyQuaternion(boat.quaternion).add(boat.position)
    v.quaternion.premultiply(boat.quaternion)
  }
}
