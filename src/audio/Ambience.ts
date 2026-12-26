import type { State } from '../simulation/DiveController'

export interface Ambience {
  enableFromUserGesture(): Promise<void>
  update(state: State, depth: number): void
  dispose(): void
}
