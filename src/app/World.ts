import { screwWash } from '../environment/ScrewWash'
import * as T from 'three'
import { createSubmarine } from '../submarine/model'
import { Environment } from '../environment/Environment'
import type { DiveController } from '../simulation/DiveController'

export class World {
  scene = new T.Scene()
  environment = new Environment(this.scene)
  private model = createSubmarine()
  private wash = screwWash()
  constructor() {
    this.model.add(this.wash.mesh)
    this.scene.add(this.model)
  }
  update(sim: DiveController, dt: number, eyeY: number) {
    this.model.position.set(sim.x, sim.y, 0)
    this.model.rotation.set(sim.roll, 0, sim.pitch, 'ZXY')
    this.model.surfaces.pose(sim.planeCue)
    for (const rotor of this.model.propellers) rotor.update(sim.distance)
    for (const instrument of Object.values(this.model.periscopes))
      instrument.setExtension(sim.extension(instrument.scope.id))
    this.wash.update(sim, eyeY)
    this.environment.update(sim, dt, eyeY)
  }
  dispose() {
    this.environment.dispose()
    this.wash.mesh.geometry.dispose()
    this.wash.mesh.material.dispose()
    this.scene.traverse((obj) => {
      if (obj instanceof T.Mesh) {
        obj.geometry.dispose()
        obj.material.dispose()
      }
    })
  }
}
