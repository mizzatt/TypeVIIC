import * as T from 'three'
import { createSubmarine } from '../submarine/model'
import { Environment } from '../environment/Environment'
import type { DiveController } from '../simulation/DiveController'

export class World {
  scene = new T.Scene()
  environment = new Environment(this.scene)
  private model = createSubmarine()
  constructor() {
    this.scene.add(this.model)
  }
  update(sim: DiveController, dt: number, eyeY: number) {
    this.model.position.set(sim.x, sim.y, 0)
    this.model.rotation.set(sim.roll, 0, sim.pitch, 'ZXY')
    this.environment.update(sim, dt, eyeY)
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
