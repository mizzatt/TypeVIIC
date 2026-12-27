// External deck closures only. IDs survive material batching as planning
// locations. See docs/hull-deck-audit.md for attribution and uncertainty.
export type CoverKind =
  | 'access'
  | 'loading'
  | 'storage'
  | 'machinery'
  | 'panel'
  | 'line-box'
  | 'marker'
export type Cover = {
  id: string
  kind: CoverKind
  x: number
  z: number
  length: number
  width: number
}
export const covers: Cover[] = []
function cover(id: string, kind: CoverKind, x: number, z: number, length: number, width: number) {
  covers.push({ id, kind, x, z, length, width })
}
function run(
  id: string,
  kind: CoverKind,
  from: number,
  to: number,
  z: number,
  width: number,
  count: number,
) {
  const pitch = (to - from) / count
  for (let i = 0; i < count; i++)
    cover(id + '-' + (i + 1), kind, from + (i + 0.5) * pitch, z, pitch - 0.012, width)
}
// Read aft to forward from the horizontal view of the David Taylor sheet.
cover('after-end', 'panel', -31.04, 0, 0.31, 0.29)
cover('after-service', 'panel', -23.82, 0, 0.42, 0.48)
run('after-store', 'storage', -22.58, -16.56, 0, 0.77, 6)
cover('after-loading', 'loading', -14.47, 0, 2.44, 0.82)
run('after-box-p', 'line-box', -15.98, -14.12, -0.72, 0.46, 2)
run('after-box-s', 'line-box', -15.98, -14.12, 0.72, 0.46, 2)
cover('engine-cover', 'machinery', -12.19, 0, 1.14, 0.79)
cover('engine-escape', 'access', -11.26, 0, 0.69, 1.06)
cover('battery-escape', 'access', -6.56, 0, 1.39, 0.81)
cover('after-buoy', 'marker', -3.95, 0, 0.86, 0.86)
cover('salvage', 'panel', 5.98, 0, 0.55, 0.51)
run('forward-box-p', 'line-box', 4.73, 6.46, -1.245, 0.49, 2)
cover('forward-box-s', 'line-box', 5.59, 1.29, 0.96, 0.49)
cover('forward-buoy', 'marker', 11.06, -0.86, 0.87, 0.87)
cover('forward-loading', 'loading', 12.72, 0.245, 2.91, 0.805)
run('forward-store', 'storage', 14.8, 19.54, 0.266, 0.796, 4)
run('boat-space', 'storage', 15.23, 19.09, -0.58, 0.572, 4)
cover('fore-end', 'panel', 28.03, -0.272, 0.486, 0.362)
for (const [index, [x, z, l, w]] of [
  [-30.1, -0.26, 0.29, 0.33],
  [-30.1, 0.31, 0.29, 0.3],
  [-29.51, -0.48, 0.28, 0.29],
  [-29.51, 0.49, 0.28, 0.29],
  [-28.19, -0.586, 0.28, 0.24],
  [-28.19, 0.59, 0.28, 0.24],
  [-19.67, -0.61, 0.37, 0.36],
  [-19.67, 0.61, 0.37, 0.36],
  [-13.01, -0.81, 0.346, 0.29],
  [-13.01, 0.81, 0.346, 0.29],
  [-8.46, 0.94, 0.347, 0.346],
  [-7.42, 0.94, 0.347, 0.346],
  [-5.53, 0.99, 0.35, 0.34],
  [-5.53, -1.04, 0.35, 0.34],
  [-2.86, 0.786, 0.438, 0.33],
  [3.87, -1.36, 0.536, 0.298],
  [4.26, 1.215, 0.695, 0.405],
  [10.02, 0, 0.586, 0.785],
  [19.87, -0.46, 0.398, 0.564],
  [22.68, 0.539, 0.368, 0.36],
  [23.25, -0.541, 0.388, 0.351],
  [26.47, -0.21, 0.18, 0.281],
].entries())
  cover('small-' + (index + 1), 'panel', x, z, l, w)

// One pair total at each end, then a pair on each side near each third.
export const bitts = [
  { id: 'stern', x: -28.58, z: 0 },
  { id: 'aft-port', x: -11.54, z: -0.913 },
  { id: 'aft-starboard', x: -11.54, z: 0.913 },
  { id: 'fore-port', x: 12.37, z: -0.922 },
  { id: 'fore-starboard', x: 12.37, z: 0.922 },
  { id: 'bow', x: 24.64, z: -0.39 },
]

// Candidate exterior stations only. The crosswise drive in the elevation
// is below the planking. See the Phase 3.8 review before adding equipment.
export const capstanSeat = { x: 21.79, z: -0.364 }
export const leads = [
  { x: -31.52, z: 0, yaw: 0 },
  { x: 31.54, z: 0, yaw: 0 },
  { x: 29.16, z: -0.274, yaw: 0.32 },
  { x: 29.16, z: 0.274, yaw: -0.32 },
]
