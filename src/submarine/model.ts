import { Parts } from './parts'
import { deck } from './deck'
import { hull } from './hull'
import { stern } from './stern'
import { tower, scopes } from './tower'

export function createSubmarine() {
  const parts = new Parts()
  hull(parts)
  stern(parts)
  tower(parts)
  scopes(parts)
  deck(parts)
  return parts.finish()
}
