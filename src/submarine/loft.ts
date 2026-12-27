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

// Share normals around the nose and trailing edge. Separate the end faces
// so their normals cannot flatten the last curved section.
export function closedLoft(parts: Parts, rows: Point[][], color: number) {
  const n = rows[0].length
  const vertices = rows.flat()
  const indices: number[] = []
  for (let i = 0; i < rows.length - 1; i++) {
    for (let j = 0; j < n; j++) {
      const a = i * n + j,
        b = i * n + ((j + 1) % n)
      indices.push(a, b, a + n, a + n, b, b + n)
    }
  }
  for (const ring of [[...rows[0]].reverse(), rows[rows.length - 1]]) {
    const start = vertices.length
    vertices.push(...ring)
    for (let j = 1; j < n - 1; j++) indices.push(start, start + j, start + j + 1)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices.flat(), 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(vertices.length * 2), 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  parts.add(color, geo)
}
