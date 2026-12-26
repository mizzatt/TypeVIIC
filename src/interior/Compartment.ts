import type { Group, Box3 } from 'three'
import type { Interactable } from '../interaction/InteractionManager'

// Future compartments attach to the submarine, in the same local metre frame.
export interface Compartment {
  id: string
  group: Group
  walkableBounds: Box3
  equipment: readonly Interactable[]
  dispose(): void
}
