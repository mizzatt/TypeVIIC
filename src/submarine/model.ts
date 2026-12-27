import type { Mesh } from 'three'
import { boat } from '../config/dimensions.ts'
import { createSurfaces } from './surfaces.ts'
import { createPeriscopes } from './periscopes.ts'
import { createPropeller } from './propellers.ts'
import { hatchCover } from './access.ts'
import { saddles } from './saddles.ts'
import { casing } from './casing.ts'
import { Parts } from './parts.ts'
import { deck } from './deck.ts'
import { hull } from './hull.ts'
import { stern } from './stern.ts'
import { tower, scopes } from './tower.ts'

export function createSubmarine() {
  const parts = new Parts()
  hull(parts)
  saddles(parts)
  casing(parts)
  stern(parts)
  tower(parts)

  scopes(parts)
  deck(parts)
  const model = parts.finish()
  const cover = new Parts()
  hatchCover(cover)
  const lids = cover.finish().children.slice() as Mesh[]
  const { x, radius, lip } = boat.access.hatch
  for (const mesh of lids) {
    mesh.position.set(x - radius - 0.04, boat.bridge.platform + lip, 0)
    mesh.geometry.translate(-mesh.position.x, -mesh.position.y, 0)
    model.add(mesh)
  }
  const propellers = [-1, 1].map(createPropeller)
  for (const rotor of propellers) model.add(rotor.mesh)
  const periscopes = createPeriscopes()
  for (const scope of Object.values(periscopes)) model.add(...scope.meshes)
  const surfaces = createSurfaces()
  model.add(...surfaces.forward, ...surfaces.aft, ...surfaces.rudders)
  return Object.assign(model, { propellers, periscopes, surfaces, lids })
}
