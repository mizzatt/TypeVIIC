import type { Vector3 } from 'three'
import type { Collision } from './Collision'

export interface Movement {
  readonly position: Readonly<Vector3>
  update(direction: Readonly<Vector3>, seconds: number, collision: Collision): void
}
