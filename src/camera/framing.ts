import { boat } from '../config/dimensions.ts'
import { camera } from '../config/settings.ts'

// Aim slightly toward the nearer end in oblique views to offset perspective.
// Move back to midships for details and for broadside views.
export function focusOffset(directionX: number, radius: number) {
  const weight = Math.min(1, Math.max(0, (radius - 35) / 35))
  return (camera.target[0] * weight * directionX) / Math.sin(camera.azimuth)
}

// The camera ray begins inside a conservative box in hull coordinates.
// Constrain only the rendered eye, so orbiting away restores the chosen zoom.
export function safeRadius(x: number, y: number, z: number, focusX: number) {
  const clearance = 1
  const end = boat.length / 2 + clearance - Math.sign(x) * focusX
  const side = boat.beam / 2 + clearance
  const vertical = y < 0 ? boat.draught + camera.target[1] + clearance : camera.minRadius
  return Math.min(end / Math.abs(x), side / Math.abs(z), vertical / Math.abs(y))
}
