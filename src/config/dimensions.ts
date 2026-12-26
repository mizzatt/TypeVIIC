// Metres, relative to the calm surface. Stations run from stern to bow.
export const boat = {
  length: 67.2,
  beam: 6.2,
  draught: 4.74,
  pressureHull: { length: 50.5, beam: 4.7 },
  bridge: { length: 6.5, beam: 2.05, top: 5.7, platform: 4.32 },
  scopes: [
    { x: 0.8, top: 9.15 },
    { x: -0.52, top: 8.35 },
  ],
  hatchStations: [-23, -15, -7, 4.78, 15, 22],
  bollardStations: [-29, -27, 24, 27, 29],
  railSpans: [
    [-19, -4],
    [-3, 5],
    [6, 15],
  ],
  railHeight: 0.79,
  deckGunX: 7.85,
  shaftOffset: 1.2,
  propellerRadius: 0.81,
}
const half = boat.length / 2
// x, half beam at saddle, half deck width, deck height, keel height
export const stations = [
  [-half, 0.035, 0.025, 1.22, 0.47],
  [-33, 0.48, 0.43, 1.24, 0.06],
  [-31, 0.82, 0.79, 1.26, -0.44],
  [-28, 1.05, 0.98, 1.29, -1.62],
  [-25, 1.36, 1.13, 1.34, -2.89],
  [-21, 1.73, 1.28, 1.42, -3.78],
  [-17, 2.15, 1.39, 1.54, -4.27],
  [-14, 2.65, 1.44, 1.6, -4.55],
  [-9, boat.beam / 2, 1.49, 1.63, -boat.draught],
  [8, boat.beam / 2, 1.49, 1.63, -boat.draught],
  [14, 2.65, 1.44, 1.67, -4.59],
  [18, 2.09, 1.37, 1.73, -4.32],
  [22, 1.72, 1.29, 1.83, -4],
  [26, 1.31, 1.14, 1.99, -3.64],
  [29, 0.92, 0.89, 2.16, -3.31],
  [31, 0.57, 0.56, 2.31, -2.95],
  [32.25, 0.29, 0.285, 2.43, -2.28],
  [33, 0.14, 0.135, 2.52, 0.31],
  [half, 0.025, 0.02, 2.6, 2.58],
]
export function section(x: number) {
  const i = stations.findIndex((s) => s[0] >= x)
  if (i < 1) return stations[i === 0 ? 0 : stations.length - 1]
  const a = stations[i - 1],
    b = stations[i]
  return a.map((v, j) => v + ((b[j] - v) * (x - a[0])) / (b[0] - a[0]))
}
