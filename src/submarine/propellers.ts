import * as T from 'three'
import { boat } from '../config/dimensions.ts'
import { Parts, paint, type Point } from './parts.ts'
import { strip } from './loft.ts'

export function shaft(side: number) {
  const { propellerX, propellerY, shaftOffset, shaftRoot } = boat
  const center = new T.Vector3(propellerX, propellerY, side * shaftOffset)
  const root = new T.Vector3(shaftRoot.x, shaftRoot.y, side * shaftRoot.offset)
  return { center, root, axis: root.clone().sub(center).normalize() }
}

// Local +X points up the shaft. Wrap oval sections around it to bound the
// entire twisted blade by the design radius, including the rounded tips.
function blade(offset: number, side: number) {
  return Array.from({ length: 25 }, (_, i) => {
    const t = Math.sin((i * Math.PI) / 48)
    const r = T.MathUtils.lerp(0.118, boat.propellerRadius, t)
    const width = (0.082 + 0.32 * t) * Math.sqrt(1 - t * t)
    const twist = 0.95 - 0.55 * t
    return Array.from({ length: 21 }, (_, j): Point => {
      const angle = (j * Math.PI) / 10
      const u = width * Math.cos(angle)
      const v = (0.034 - 0.022 * t) * Math.sin(angle) * Math.sqrt(1 - t * t)
      const a = offset + side * (0.23 * t * t + (u * Math.cos(twist) - v * Math.sin(twist)) / r)
      return [
        u * Math.sin(twist) + v * Math.cos(twist) - 0.067 * t * t,
        r * Math.cos(a),
        r * Math.sin(a),
      ]
    })
  })
}

export function createPropeller(side: number) {
  const batch = new Parts()
  const hub = [
    [0, -0.425],
    [0.053, -0.405],
    [0.097, -0.34],
    [0.142, -0.21],
    [0.15, -0.2],
    [0.15, -0.18],
    [0.158, -0.175],
    [0.17, 0.09],
    [0.158, 0.19],
    [0.137, 0.22],
    [0.137, 0.26],
    [0, 0.26],
  ]
  batch.add(
    paint.screw,
    new T.LatheGeometry(
      hub.map(([r, x]) => new T.Vector2(r, x)),
      40,
    ).rotateZ(-Math.PI / 2),
  )
  for (let i = 0; i < 3; i++) strip(batch, blade((i * 2 * Math.PI) / 3, side), paint.screw)
  const mesh = batch.finish().children[0] as T.Mesh
  mesh.name = side < 0 ? 'Port propeller' : 'Starboard propeller'
  const { center, axis } = shaft(side)
  mesh.position.copy(center)
  const alignment = mesh.quaternion.setFromUnitVectors(new T.Vector3(1, 0, 0), axis).clone()
  return {
    mesh,
    // Absolute, unwrapped travel survives world rebasing and repeated draws.
    // Cinematic gearing only. Both blades at the top travel outboard.
    update(distance: number) {
      mesh.quaternion.copy(alignment)
      mesh.rotateX(side * ((distance * 0.68) % (Math.PI * 2)))
    },
  }
}
