import * as T from 'three'
import { Compartment, c } from './Compartment.ts'
import { overheadSeat } from './joinery.ts'

// US II.H and British Lighting and Heating §§4–5 support a rigid base
// and covered glass. Positions over the ledges and table are estimates.
export function accommodationLights(m: Compartment, glass: Compartment) {
  return [
    [6.47, 0.879], // wireless
    [7.93, 0.879], // listening
    [8.026, -0.811], // writing ledge, aft of the cupboard doors
    [9.52, -0.849], // wardroom table
  ].map(([x, z]) => {
    const { y, tilt } = overheadSeat(z)
    const at = new T.Vector3(x, y, z)
    const axis = new T.Vector3(1, 0, 0)
    function fit(target: Compartment, color: number, g: T.BufferGeometry) {
      target.add(color, g.rotateX(tilt), at.toArray())
    }
    // Positive depth is down and inboard, normal to the sheathing.
    function lathe(target: Compartment, color: number, section: number[][]) {
      fit(
        target,
        color,
        new T.LatheGeometry(section.map(([r, d]) => new T.Vector2(r, -d)).reverse(), 32),
      )
    }
    lathe(m, c.casting, [
      [0, -0.003],
      [0.077, -0.003],
      [0.078, 0.006],
      [0.075, 0.012],
      [0.061, 0.012],
      [0.05, 0.034],
      [0.05, 0.041],
      [0, 0.041],
    ])
    lathe(m, c.iron, [
      [0, 0.04],
      [0.055, 0.04],
      [0.056, 0.045],
      [0.055, 0.054],
      [0.051, 0.058],
      [0, 0.058],
    ])
    lathe(glass, c.lamp, [
      [0.046, 0.057],
      [0.046, 0.102],
      [0.044, 0.116],
      [0.038, 0.127],
      [0.027, 0.136],
      [0.015, 0.141],
      [0, 0.143],
    ])
    for (const s of [-1, 1]) {
      fit(m, c.tin, new T.CylinderGeometry(0.005, 0.005, 0.004, 6).translate(0.068 * s, -0.013, 0))
    }
    return new T.Vector3(0, -0.201, 0).applyAxisAngle(axis, tilt).add(at)
  })
}
