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

// Extend the local orbit if necessary for clearance in the pitched frame,
// then shift both the focus and the eye with the boat.
export function followOrbit(eye: import('three').Vector3, depth: number, x: number, pitch: number) {
  const radius = eye.length()
  eye.normalize()
  const offset = focusOffset(eye.x, radius)
  const c = Math.cos(pitch),
    s = Math.sin(pitch)
  const safe = safeRadius(eye.x * c + eye.y * s, eye.y * c - eye.x * s, eye.z, offset)
  eye.multiplyScalar(Math.max(radius, safe))
  eye.x += x + offset * c
  eye.y += camera.target[1] - depth + offset * s
}
