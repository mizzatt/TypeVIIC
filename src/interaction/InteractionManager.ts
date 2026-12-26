import type { Object3D, Ray } from 'three'

export interface Interactable {
  object: Object3D
  label: string
  activate(): void
}
export interface InteractionManager {
  register(item: Interactable): () => void
  focus(ray: Ray): Interactable | undefined
}
