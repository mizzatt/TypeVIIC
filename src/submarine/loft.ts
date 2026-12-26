import * as T from 'three'
import type { Parts, Point } from './parts.ts'

// Join matching vertices on successive cross-sections.
export function strip(parts: Parts, rows: Point[][], color: number) {
  const geo = new T.BufferGeometry(),
    indices: number[] = []
  const n = rows[0].length
  rows.forEach((_, i) => {
    if (!i) return
    for (let j = 0; j < n - 1; j++) {
      const a = (i - 1) * n + j
      indices.push(a, a + 1, a + n, a + n, a + 1, a + n + 1)
    }
  })
  geo.setAttribute('position', new T.Float32BufferAttribute(rows.flat(2), 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(rows.length * n * 2), 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  parts.add(color, geo)
}
