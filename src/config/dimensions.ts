// Metres relative to calm water. See HISTORICAL_REFERENCES.md for the scan datum.
export const boat = {
  length: 67.1,
  beam: 6.2,
  draught: 4.74,
  pressureHull: { length: 50.5, beam: 4.7, centerX: -0.65, capLength: 0.75 },
  bridge: { aft: -2.5, front: 4.55, beam: 2.25, top: 4.65, platform: 3.08, basketX: -1 },
  // Phase 3.6 visually reconstructed profiles. See docs/exterior-audit.md.
  screen: {
    skin: 0.038,
    sprayReach: 0.235,
    sprayRise: 0.23,
    lip: 0.018,
    windReach: 0.112,
    windRise: 0.225,
  },
  // X, half breadth and height over the local deck. First section enters the fairwater.
  compass: [
    [4.13, 0.5, 0.99],
    [4.34, 0.475, 0.949],
    [4.56, 0.446, 0.87],
    [4.88, 0.399, 0.768],
    [5.16, 0.336, 0.667],
    [5.39, 0.256, 0.562],
    [5.54, 0.154, 0.418],
    [5.61, 0.081, 0.252],
    [5.64, 0, 0],
  ],
  // Estimated access dimensions, see docs/bridge-access.md. Z signs mirror the sides.
  access: {
    rungX: 0.46,
    rungWidth: 0.39,
    rungCount: 5,
    rungRadius: 0.018,
    neckHalfWidth: 0.75,
    standOff: 0.16,
    screenX: 0.97,
    screenZ: 0.95,
    basketRadius: 1.25,
    railEndAngle: 0.85,
    railHeight: 1.16,
    hatch: { x: 2.51, z: 0, radius: 0.31, lip: 0.065, plate: 0.03 },
    sightX: 3.19,
  },
  scopes: [
    { x: 3.85, top: 7.35 },
    { x: 1.5, top: 9.35 },
  ],
  hatchStations: [-15.4, 13.6],
  markerBuoys: [-4, 11.1],
  bollardStations: [-29, -23, 21, 26],
  deckRail: {
    aftFoot: -5.15,
    aftPeak: -4.04,
    aftBrace: -3.22,
    foreBrace: 3.84,
    forePeak: 4.55,
    posts: [5.56, 6.89, 7.74, 8.82, 9.6],
    starboardEnd: 10.64,
    portEnd: 9.73,
    wireHeight: 1.02,
    barHeight: 0.53,
  },
  anchorX: 29.52,
  deckGunX: 7.7,
  // Static display poses, measured from each mounting surface.
  deckGunHeight: 1.29,
  platformGunHeight: 1.47,
  insulator: { length: 0.152, radius: 0.051 },
  shaftRoot: { x: -21.2, y: -2.18, offset: 0.73 },
  shaftOffset: 1.22,
  propellerRadius: 0.81,
  propellerX: -27.85,
  propellerY: -2.51,
  bowPlaneX: 25.35,
  sternPlaneX: -28.55,
  keelHalfWidth: 0.38,
}
const half = boat.length / 2
const ph = boat.pressureHull
export const pressureAft = ph.centerX - ph.length / 2
export const pressureForward = ph.centerX + ph.length / 2
const midRadius = ph.beam / 2 + 0.05

// Hand-faired stations. X, overall half-beam (including saddles), deck half-width,
// deck Y, lowest Y including keel, bare body half-width, body centre Y.
// The exposed ends outside the pressure body use flattened sections.
export const stations = [
  [-half, 0, 0, 0.48, -0.44, 0, 0.02],
  [-32.9, 0.23, 0.19, 0.55, -0.68, 0.23, -0.08],
  [-31, 0.56, 0.53, 0.72, -0.82, 0.56, -0.12],
  [-29, 0.79, 0.76, 0.86, -1.35, 0.79, -0.47],
  [-27, 0.96, 0.92, 0.93, -1.98, 0.96, -0.89],
  [pressureAft, 1.07, 0.99, 0.96, -2.28, 1.07, -1.15],
  [pressureAft + ph.capLength, 1.14, 1.02, 0.99, -2.39, 1.14, -1.25],
  [-22, 1.45, 1.07, 1.05, -2.91, 1.45, -1.46],
  [-19, 1.71, 1.11, 1.09, -3.39, 1.71, -1.68],
  [-17, 1.89, 1.15, 1.12, -3.68, 1.89, -1.79],
  [-15, 2.1, 1.24, 1.15, -4.07, 2, -1.82],
  [-12, 2.55, 1.42, 1.17, -4.54, 2.14, -1.86],
  [-9, 2.81, 1.53, 1.18, -4.62, 2.24, -1.88],
  [-5, 3, 1.61, 1.19, -4.7, 2.34, -1.89],
  [-1.9, boat.beam / 2, 1.65, 1.2, -boat.draught, midRadius, -1.9],
  [1.5, boat.beam / 2, 1.65, 1.2, -boat.draught, midRadius, -1.9],
  [5.7, boat.beam / 2, 1.63, 1.21, -boat.draught, midRadius, -1.9],
  [9, 2.97, 1.57, 1.23, -4.68, 2.34, -1.88],
  [12, 2.68, 1.38, 1.25, -4.6, 2.26, -1.84],
  [15, 2.32, 1.22, 1.28, -4.45, 2.13, -1.77],
  [17, 2.02, 1.15, 1.31, -4.06, 2.02, -1.68],
  [20, 1.83, 1.09, 1.36, -3.39, 1.83, -1.56],
  [pressureForward - ph.capLength, 1.56, 1.02, 1.43, -2.93, 1.56, -1.37],
  [pressureForward, 1.48, 1, 1.45, -2.82, 1.48, -1.32],
  [26, 1.33, 0.96, 1.48, -2.72, 1.33, -1.25],
  [28, 1.04, 0.88, 1.52, -2.64, 1.04, -1.2],
  [30, 0.71, 0.67, 1.57, -2.34, 0.71, -1.04],
  [31.3, 0.42, 0.41, 1.61, -1.71, 0.42, -0.62],
  [32.5, 0.2, 0.19, 1.65, -0.39, 0.2, 0.27],
  [33.35, 0.07, 0.06, 1.6, 0.83, 0.07, 1.09],
  [half, 0, 0, 1.39, 1.25, 0, 1.29],
]

export function section(x: number) {
  const i = stations.findIndex((row) => row[0] >= x)
  if (i < 1) return stations[i === 0 ? 0 : stations.length - 1]
  const a = stations[i - 1],
    b = stations[i]
  return a.map((v, j) => v + ((b[j] - v) * (x - a[0])) / (b[0] - a[0]))
}
