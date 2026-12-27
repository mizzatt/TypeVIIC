import { exteriorMaterial } from './materials.ts'
export { paint } from './materials.ts'
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export type Point = [number, number, number]
// Batch static pieces by finish. The geometry remains independently authored.
export class Parts {
  private groups = new Map<number, T.BufferGeometry[]>()
  add(color: number, geometry: T.BufferGeometry, at: Point = [0, 0, 0]) {
    if (!geometry.index)
      geometry.setIndex(Array.from({ length: geometry.attributes.position.count }, (_, i) => i))
    geometry.translate(...at)
    if (!this.groups.has(color)) this.groups.set(color, [])
    this.groups.get(color)!.push(geometry)
  }
  box(c: number, p: Point, size: Point, yaw = 0) {
    this.add(c, new T.BoxGeometry(...size).rotateY(yaw), p)
  }
  rod(c: number, a: Point, b: Point, r: number, end = r, sides = 8) {
    const start = new T.Vector3(...a),
      v = new T.Vector3(...b).sub(start)
    const shape = new T.CylinderGeometry(end, r, v.length(), sides)
    shape.applyQuaternion(
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()),
    )
    this.add(c, shape, start.lerp(new T.Vector3(...b), 0.5).toArray())
  }
  post(c: number, x: number, y: number, z: number, h: number, r: number, end = r, sides = 16) {
    this.rod(c, [x, y, z], [x, y + h, z], r, end, sides)
  }
  ring(c: number, p: Point, r: number, tube: number) {
    this.add(c, new T.TorusGeometry(r, tube, 6, 32).rotateX(Math.PI / 2), p)
  }
  finish(finishMaterial = exteriorMaterial) {
    const group = new T.Group()
    for (const [color, geometries] of this.groups) {
      const geometry = mergeGeometries(geometries)
      const material = finishMaterial(color)
      const mesh = new T.Mesh(geometry, material)
      mesh.castShadow = mesh.receiveShadow = true
      group.add(mesh)
      geometries.forEach((g) => g.dispose())
    }
    return group
  }
}
