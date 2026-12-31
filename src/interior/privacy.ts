import * as T from 'three'
import { accommodation as a } from '../config/dimensions.ts'
import { c, Compartment } from './Compartment.ts'
import { sole } from './joinery.ts'

// Photo 14 suggests a narrow gathering beside the locker. Hanging lengths
// follow the requested open arrangement. Rods and hems are reconstructed.
export function privacy(m: Compartment) {
  // Stop the rail in the two returns. Only the gathered cloth takes floor space.
  function panel(
    lo: number,
    hi: number,
    z: number,
    y: number,
    foot: number,
    start: number,
    span: number,
    folds: number,
    color: number,
  ) {
    const small = folds < 5
    const depth = small ? 0.021 : y < -1 ? 0.016 : 0.034
    const rail = small ? 0.005 : 0.007
    m.axial(c.iron, [(lo + hi) / 2, y, z], rail, hi - lo)
    for (const x of [lo + 0.009, hi - 0.009]) m.axial(c.bronze, [x, y, z], 0.013, 0.02)

    const across = folds * 16,
      down = 32
    const cloth = new T.PlaneGeometry(1, 1, across, down)
    const p = cloth.attributes.position
    const top = y - 0.014
    // Gather each bay at a ring. Vary the fullness, drift and hem drop
    // continuously down the panel, keeping the pleats in their original order.
    for (let i = 0; i <= across; i++) {
      const u = i / across
      const phase = 2 * Math.PI * folds * u
      const f = Math.sin(13 * u + start)
      const at = start + span * (u + 0.018 * Math.sin(12 * u) + 0.005 * Math.sin(27 * u))
      if (i % 16 === 0) m.rim(c.bronze, [at, y, z], 0.014, 0.0024)
      for (let j = 0; j <= down; j++) {
        const t = j / down
        const gather = Math.sin(Math.PI * t)
        // Let the weight pull some folds toward the stack and others
        // out again at the foot. Keep both selvedges within the bay.
        const drift =
          span *
          gather *
          (0.047 * Math.sin(4 * t + start + u * 4) + 0.022 * Math.sin(9 * t + 11 * u))
        const x = at + drift + span * (u - 0.5) * (0.05 * t - 0.22 * gather)
        const height =
          top +
          (foot - top) * t +
          0.007 * t * t * Math.sin(phase + start) -
          0.004 * (1 - t) ** 8 * (1 - Math.cos(phase))
        const wave =
          phase +
          1.12 * t * f +
          0.71 * gather * Math.sin(phase * 0.32 + 6 * t) +
          0.39 * Math.sin(9 * t) * Math.cos(phase * 0.14)
        const fullness = 0.76 + 0.12 * f + 0.11 * Math.sin(7 * t + u * 10)
        const fold =
          fullness * Math.sin(wave) +
          0.08 * Math.sin(2 * wave + 3 * t) +
          0.11 * gather * Math.cos(u * 21 + 5 * t)
        p.setXYZ(j * (across + 1) + i, x, height, z + depth * fold)
      }
    }
    cloth.computeVertexNormals()
    m.add(color, cloth)
    // Turned edges follow the actual folds, including at the gathered end.
    function seam(n: number, index: (k: number) => number) {
      const points = Array.from({ length: n + 1 }, (_, i) =>
        new T.Vector3().fromBufferAttribute(p, index(i)),
      )
      m.add(color, new T.TubeGeometry(new T.CatmullRomCurve3(points), n, 0.0022, 5, false))
    }
    for (const i of [0, across]) seam(down, (j) => j * (across + 1) + i)
    for (const j of [0, down]) seam(across, (i) => j * (across + 1) + i)
    m.block(start + span / 2, z, span + 0.026, depth * 2.36)
  }

  const deck = sole + 0.035,
    base = a.lower - 0.055
  panel(a.captain + 0.02, a.ward - 0.02, -0.377, -0.229, deck, 6.521, 0.276, 11, c.ticking)
  panel(a.ward + 0.03, a.chiefs - 0.03, -0.349, -0.228, base, 10.202, 0.301, 11, c.canvas)
  // Match the 83 mm total end allowance of each berth frame. The
  // lower rail sits below the fascia, outboard of the cupboard backs.
  function pair(lo: number, hi: number, side: number, upper: number, lower: number, color: number) {
    const aft = lo + 0.0415,
      forward = hi - 0.0415
    for (const [height, z] of [
      [-0.269, 0.659],
      [a.upper - 0.096, 0.711],
    ]) {
      for (const end of [aft, forward]) {
        const anchor = end === aft ? lo + 0.02 : hi - 0.02
        m.rod(c.casing, [anchor, height, side * z], [end, height, side * z], 0.009)
      }
    }
    panel(aft, forward, side * 0.659, -0.269, a.upper - 0.047, upper, 0.305, 10, color)
    panel(aft, forward, side * 0.711, a.upper - 0.096, base, lower, 0.276, 11, color)
  }
  pair(a.opposite, a.chiefs, 1, 8.746, 9.924, c.blanket)
  pair(a.chiefs, a.stores, -1, 11.155, 11.895, c.wool)
  pair(a.chiefs, a.stores, 1, 11.622, 10.824, c.blanket)
  panel(12.586, 13.039, -0.515, -0.338, deck, 12.608, 0.093, 4, c.canvas)
}
