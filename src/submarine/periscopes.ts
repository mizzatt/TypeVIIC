import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { instruments, scopeTop, type Scope } from '../config/dimensions.ts'
import { Parts, paint as p } from './parts.ts'

const inch = 0.0254
const barrel = (7.1 * inch) / 2
const circumferenceRadius = (inches: number) => (inches * inch) / (2 * Math.PI)

// Y is relative to the cap. The cylindrical portion continues inside the
// opaque guide at every lift, without changing scale or rebuilding vertices.
function turned(m: Parts, color: number, profile: number[][]) {
  m.add(
    color,
    new T.LatheGeometry(
      profile.map(([drop, r]) => new T.Vector2(r, -drop)),
      48,
    ),
  )
}

function lookout(m: Parts) {
  // ONI II.B.11(b) gives the maximum and the top, not the waist.
  // The bell-shaped head and smooth, long shoulder follow IWM A 9862.
  const r = (4 * inch) / 2
  turned(m, p.trim, [
    [0, 0],
    [0, 0.032],
    [0.003, 0.042],
    [0.009, 0.048],
    [0.017, r],
    [0.085, r],
    [0.122, 0.048],
    [0.187, 0.043],
    [0.26, 0.038],
    [0.38, 0.035],
    [0.5, 0.035],
    [0.64, 0.038],
    [0.85, 0.046],
    [1.05, 0.058],
    [1.35, 0.08],
    [1.51, barrel],
  ])
  turned(m, p.silver, [
    [1.51, barrel],
    [3, barrel],
  ])
  m.ring(p.machined, [0, -1.512, 0], barrel, 0.0015)
}

function attack(m: Parts) {
  // 24 September 1941, inspection sketch 34a. The head and neck
  // labels are circumferences. D is the upper wire clamp, B the weld.
  const head = circumferenceRadius(5 + 5 / 16),
    neck = circumferenceRadius(3 + 29 / 32)
  const d = 17.5 * inch,
    b = d + 30 * inch,
    c = (b + d) / 2
  const radius = (u: number) => T.MathUtils.lerp(0.021, 0.071, u)
  turned(m, p.machined, [
    [0, 0],
    [0, head - 0.003],
    [0.001, head - 0.001],
    [0.003, head],
    [0.04, head],
    [0.051, head - 0.0005],
    [5.25 * inch, neck],
    [0.147, neck],
    [d, radius(0)],
    [b, radius(1)],
    [56 * inch, barrel],
    [5.6, barrel],
  ])
  m.ring(p.trim, [0, -0.04, 0], head, 0.0008)
  for (const [y, u] of [
    [d, 0],
    [c, 0.5],
  ]) {
    const r = radius(u)
    m.post(p.rail, 0, -y - 0.004, 0, 0.008, r + 0.006, r + 0.006, 40)
    m.ring(p.silver, [0, -y + 0.003, 0], r + 0.005, 0.001)
  }
  for (let i = 0; i < 5; i++) {
    const path = Array.from({ length: 49 }, (_, j) => {
      const u = j / 48,
        a = (i * Math.PI * 2) / 5 + 1.5 * Math.PI * u
      const r = radius(u) + 0.002
      return new T.Vector3(r * Math.cos(a), -T.MathUtils.lerp(d, b, u), r * Math.sin(a))
    })
    m.add(p.trim, new T.TubeGeometry(new T.CatmullRomCurve3(path), 48, 0.0025, 7, false))
    const { x, z } = path[0]
    m.post(p.silver, x, -d + 0.003, z, 0.005, 0.0037, 0.0037, 6)
    m.add(p.rail, new T.SphereGeometry(0.0045, 8, 6), path[48].toArray())
  }
}

function opticalWindow(m: Parts, scope: Scope) {
  const search = scope.id === 'search'
  const w = search ? 0.056 : 0.021,
    h = search ? 0.076 : 0.031
  const { windowDrop: drop } = scope
  const x = scope.glassX - 0.0022
  // Shallow metal seat, black bedding, slightly recessed front glass.
  const frame = (color: number, width: number, height: number, depth: number, front: number) => {
    m.add(color, new RoundedBoxGeometry(depth, height, width, 3, w * 0.095), [
      front - depth / 2,
      -drop,
      0,
    ])
  }
  frame(p.rail, w * 1.27, h * 1.2, w * 0.44, x + 0.002)
  frame(p.black, w * 1.13, h * 1.1, w * 0.23, x + 0.0023)
  // A returned lip protects the pane. The pane centre remains the
  // reference even when the instrument is down inside the guide.
  const lip = new T.Shape()
  const outline = (path: T.Path, a: number, b: number) => {
    const r = w * 0.065
    for (const [u, v, start] of [
      [a - r, b - r, 0],
      [r - a, b - r, 1],
      [r - a, r - b, 2],
      [a - r, r - b, 3],
    ])
      path.absarc(u, v, r, (start * Math.PI) / 2, ((start + 1) * Math.PI) / 2, false)
    path.closePath()
  }
  outline(lip, w * 0.59, h * 0.565)
  const cut = new T.Path()
  outline(cut, w * 0.465, h * 0.47)
  lip.holes.push(cut)
  const rim = new T.ExtrudeGeometry(lip, {
    depth: w * 0.078,
    bevelThickness: w * 0.012,
    bevelSize: w * 0.012,
    bevelSegments: 2,
    curveSegments: 4,
  })
  m.add(p.machined, rim.rotateY(Math.PI / 2), [x + 0.002, -drop, 0])
  frame(p.glass, w, h, 0.0016, x + 0.003)
}

export function createPeriscope(scope: Scope) {
  const parts = new Parts()
  if (scope.id === 'attack') attack(parts)
  else lookout(parts)
  opticalWindow(parts, scope)
  const meshes = parts.finish().children.slice() as T.Mesh<
    T.BufferGeometry,
    T.MeshStandardMaterial
  >[]
  for (const mesh of meshes) {
    mesh.name = scope.id + ' periscope'
    mesh.position.x = scope.x
  }
  const windowMesh = meshes.find((mesh) => mesh.material.color.getHex() === p.glass)!
  const setExtension = (u: number) => {
    const y = scopeTop(scope, T.MathUtils.clamp(u, 0, 1))
    for (const mesh of meshes) mesh.position.y = y
  }
  setExtension(0)
  return { scope, meshes, windowMesh, setExtension }
}

export function createPeriscopes() {
  return {
    search: createPeriscope(instruments.search),
    attack: createPeriscope(instruments.attack),
  }
}
