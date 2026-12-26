import * as T from 'three'
import { createSubmarine } from '../submarine/model'
import { Environment } from '../environment/Environment'
import { ocean } from '../config/settings'

export class World {
  scene = new T.Scene()
  environment = new Environment(this.scene)
  private model = createSubmarine()
  constructor() {
    this.scene.add(this.model)
  }
  update(t: number, depth: number, eyeY: number) {
    const motion = 1 - T.MathUtils.smoothstep(depth, 0, 10)
    this.model.position.y = -depth + motion * ocean.heave * Math.sin(t * 0.84)
    this.model.rotation.x = motion * ocean.roll * Math.sin(t * 0.77)
    this.model.rotation.z = motion * ocean.pitch * Math.sin(t * 0.56)
    this.environment.update(t, depth, eyeY)
  }
  dispose() {
    this.environment.dispose()
    this.scene.traverse((obj) => {
      if (obj instanceof T.Mesh) {
        obj.geometry.dispose()
        obj.material.dispose()
      }
    })
  }
}
