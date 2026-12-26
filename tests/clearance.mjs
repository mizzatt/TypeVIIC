import assert from 'node:assert/strict'
import { Box3, Triangle, Vector3 } from 'three'

// Inspect triangles after material batching so the check includes rigging,
// deck furniture, the closed hatch and even thin rails crossing the path.
export function clear(object, label, a, b) {
  object.updateMatrixWorld(true)
  const box = new Box3().setFromPoints([new Vector3(...a), new Vector3(...b)])
  const face = new Triangle()
  for (const mesh of object.children) {
    const { index, attributes } = mesh.geometry
    for (let i = 0; i < index.count; i += 3) {
      mesh.getVertexPosition(index.getX(i), face.a).applyMatrix4(mesh.matrixWorld)
      mesh.getVertexPosition(index.getX(i + 1), face.b).applyMatrix4(mesh.matrixWorld)
      mesh.getVertexPosition(index.getX(i + 2), face.c).applyMatrix4(mesh.matrixWorld)
      if (box.intersectsTriangle(face))
        assert.fail(label + ' blocked near ' + face.getMidpoint(new Vector3()).toArray())
    }
  }
}
