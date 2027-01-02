import { createInterior } from '../interior/model.ts'
import type { Movement } from '../player/Movement.ts'
import { screwWash } from '../environment/ScrewWash'
import * as T from 'three'
import { createSubmarine } from '../submarine/model'
import { Environment } from '../environment/Environment'
import type { DiveController } from '../simulation/DiveController'

export class World {
  scene = new T.Scene()
  environment = new Environment(this.scene)
  readonly interior = createInterior()
  readonly model = createSubmarine()
  private wash = screwWash()
  constructor() {
    this.model.add(this.wash.mesh, this.interior.group)
    this.scene.add(this.model)
  }
  pose(sim: DiveController) {
    this.model.position.set(sim.x, sim.y, 0)
    this.model.rotation.set(sim.roll, 0, sim.pitch, 'ZXY')
  }
  access(walk: Movement) {
    const { doors, lower, upper, illuminate } = this.interior
    doors.forEach((door, i) => (door.rotation.y = walk.collision.angles[i]))
    const a = walk.lift * 1.52
    lower.rotation.z = walk.climb?.link === 'lower' ? -a : 0
    upper.rotation.z = walk.climb?.link === 'upper' ? a : 0
    for (const mesh of this.model.lids) mesh.rotation.z = upper.rotation.z
    illuminate(walk.eye)
  }
  update(sim: DiveController, dt: number, eyeY: number) {
    this.pose(sim)
    this.updateScene(sim, dt, eyeY)
  }
  updateScene(sim: DiveController, dt: number, eyeY: number) {
    this.interior.engines.update(sim,dt)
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
      obj.userData.mask?.dispose()
      if (obj instanceof T.Mesh) {
        obj.geometry.dispose()
        obj.material.dispose()
      }
    })
  }
}
