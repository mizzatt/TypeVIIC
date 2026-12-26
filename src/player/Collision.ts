import type { Vector3 } from 'three'

export interface Collision {
  // Resolve a requested displacement in submarine-local space.
  move(origin: Readonly<Vector3>, delta: Readonly<Vector3>, radius: number): Vector3
}
