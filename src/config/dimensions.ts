// Metres relative to calm water. See HISTORICAL_REFERENCES.md for the scan datum.
const draught = 4.74
// Manual A.I §2a, p. 2 gives tops above keel, not strokes. Stops, bearings and window
// offsets are exterior reconstructions. See docs/periscopes.md.
export const instruments = {
  search: {
    id: 'search',
    station: 'control',
    x: 3.85,
    top: 11.999 - draught,
    bearing: 4.59,
    lowered: 4.59,
    windowDrop: 0.054,
    glassX: 0.0572,
  },
  attack: {
    id: 'attack',
    station: 'conningTower',
    x: 1.5,
    top: 14.663 - draught,
    bearing: 4.65,
    lowered: 14.663 - draught - 17 * 0.3048,
    windowDrop: 0.022,
    glassX: 0.0262,
  },
} as const
export type ScopeId = keyof typeof instruments
export type Scope = (typeof instruments)[ScopeId]
export const scopeTop = (scope: Scope, extension: number) =>
  scope.lowered + (scope.top - scope.lowered) * extension

export const boat = {
  length: 67.1,
  beam: 6.2,
  draught,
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
  scopes: [instruments.search, instruments.attack],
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
  anchorX: 29.84,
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
  // Reconstructed stock stations, see docs/underwater.md.
  forePlane: { x: 25.06, y: -2.76, root: 1.19, tip: 2.32 },
  aftPlane: { x: -28.69, y: -1.257, root: 0.755, tip: 2.09 },
  rudder: { x: -30.15, z: 0.87, foot: -3.3, head: -1.16 },
  keelHalfWidth: 0.549,
}
const half = boat.length / 2
const ph = boat.pressureHull
export const pressureAft = ph.centerX - ph.length / 2
export const pressureForward = ph.centerX + ph.length / 2
const midRadius = ph.beam / 2 + 0.05

// Fairing from the two plan views and six frames in docs/hull-deck-audit.md.
// X, overall half-beam, half deck, sheer, underside including keel,
// core half-breadth and centre height. The counter and forefoot are flattened.
export const designStations = [
  [-half, 0, 0, 0.31, -0.13, 0, 0.04],
  [-33.46, 0.055, 0.046, 0.414, -0.59, 0.055, -0.094],
  [-33.22, 0.14, 0.107, 0.46, -0.795, 0.14, -0.12],
  [-33, 0.218, 0.17, 0.481, -0.84, 0.218, -0.14],
  [-32, 0.483, 0.38, 0.51, -0.915, 0.483, -0.16],
  // Local return below the sealed counter, enclosing the single aft shutter.
  [-31.22, 0.65, 0.515, 0.565, -1.01, 0.65, -0.199],
  [-31, 0.69, 0.551, 0.58, -1.108, 0.69, -0.21],
  [-30.65, 0.756, 0.605, 0.606, -1.225, 0.756, -0.242],
  [-30, 0.868, 0.703, 0.655, -1.16, 0.868, -0.31],
  [-29, 0.998, 0.811, 0.71, -1.31, 0.998, -0.435],
  [-28, 1.126, 0.886, 0.77, -1.482, 1.126, -0.59],
  [-27, 1.22, 0.94, 0.81, -1.72, 1.22, -0.72],
  [pressureAft, 1.324, 0.99, 0.86, -2.11, 1.324, -0.88],
  [pressureAft + ph.capLength, 1.395, 1, 0.895, -2.29, 1.395, -0.9],
  [-24, 1.51, 1.016, 0.95, -2.484, 1.51, -0.974],
  [-22, 1.678, 1.05, 1.02, -2.916, 1.678, -1.238],
  [-20, 1.833, 1.086, 1.075, -3.33, 1.833, -1.497],
  [-19, 1.91, 1.107, 1.099, -3.59, 1.91, -1.61],
  [-17, 2.035, 1.14, 1.129, -4.165, 2.035, -1.732],
  [-16.25, 2.084, 1.152, 1.14, -4.33, 2.084, -1.769],
  [-15.65, 2.17, 1.166, 1.147, -4.4, 2.106, -1.79],
  [-14.6, 2.306, 1.181, 1.15, -4.51, 2.145, -1.81],
  [-12, 2.566, 1.218, 1.16, -4.665, 2.228, -1.846],
  [-10, 2.748, 1.25, 1.167, -4.703, 2.285, -1.85],
  [-7, 2.951, 1.307, 1.174, -4.73, 2.35, -1.88],
  [-5, 3.034, 1.393, 1.18, -boat.draught, 2.38, -1.89],
  [-1.9, 3.091, 1.482, 1.18, -boat.draught, midRadius, -1.9],
  [0, boat.beam / 2, 1.55, 1.18, -boat.draught, midRadius, -1.9],
  [1.5, 3.094, 1.641, 1.18, -boat.draught, midRadius, -1.9],
  [3.8, 3.058, 1.781, 1.18, -boat.draught, midRadius, -1.9],
  [5.7, 3.01, 1.893, 1.18, -boat.draught, midRadius, -1.9],
  [7.7, 2.938, 1.938, 1.18, -boat.draught, 2.37, -1.89],
  [8.8, 2.878, 1.899, 1.18, -boat.draught, 2.343, -1.87],
  [9.65, 2.818, 1.779, 1.18, -4.73, 2.32, -1.873],
  [11, 2.683, 1.47, 1.185, -4.696, 2.279, -1.883],
  [12, 2.563, 1.286, 1.193, -4.65, 2.245, -1.886],
  [13, 2.452, 1.16, 1.206, -4.566, 2.206, -1.895],
  [14.6, 2.255, 1.08, 1.244, -4.374, 2.124, -1.9],
  [15.7, 2.112, 1.048, 1.28, -4.18, 2.053, -1.9],
  [16.24, 2.023, 1.032, 1.3, -4.08, 2.023, -1.894],
  [17, 1.979, 1.007, 1.325, -3.99, 1.979, -1.88],
  [19, 1.862, 0.954, 1.39, -3.62, 1.862, -1.758],
  [21, 1.745, 0.91, 1.45, -3.51, 1.745, -1.711],
  [pressureForward - ph.capLength, 1.559, 0.805, 1.51, -3.35, 1.559, -1.652],
  [pressureForward, 1.495, 0.77, 1.526, -3.31, 1.495, -1.617],
  [26, 1.35, 0.709, 1.54, -3.201, 1.35, -1.52],
  [27, 1.221, 0.661, 1.555, -3.094, 1.221, -1.42],
  [28, 1.094, 0.592, 1.569, -2.943, 1.094, -1.261],
  [29, 0.933, 0.526, 1.582, -2.758, 0.933, -1.06],
  [30, 0.746, 0.45, 1.598, -2.452, 0.746, -0.814],
  [30.7, 0.606, 0.39, 1.609, -2.092, 0.606, -0.582],
  [31.3, 0.494, 0.33, 1.616, -1.586, 0.494, -0.269],
  [32, 0.341, 0.245, 1.626, -0.78, 0.341, 0.12],
  [32.8, 0.18, 0.142, 1.641, 0.223, 0.18, 0.72],
  [33.12, 0.122, 0.085, 1.625, 0.632, 0.122, 1.016],
  [33.35, 0.066, 0.042, 1.556, 0.929, 0.066, 1.19],
  [33.5, 0.026, 0.015, 1.43, 1.117, 0.026, 1.264],
  [half, 0, 0, 1.3, 1.223, 0, 1.26],
]

// Fair the ends and the tank belt through the original offsets. Harmonic
// tangents keep each ordinate between its original station values.
function tangent(i: number, j: number) {
  const a = designStations[i - 1],
    b = designStations[i],
    c = designStations[i + 1]
  const left = (b[j] - a[j]) / (b[0] - a[0])
  if (!c || b[0] === pressureForward) return left
  const right = (c[j] - b[j]) / (c[0] - b[0])
  return left * right > 0 ? (2 * left * right) / (left + right) : 0
}

export const stations = designStations.flatMap((a, i) => {
  const b = designStations[i + 1]
  const x = a[0]
  const belt = x >= -16.25 && x < 16.24
  if (!i || !b || (!belt && x >= pressureAft && x < pressureForward)) return [a]
  const span = b[0] - a[0]
  const spacing = x >= -12 && x < 11 ? 0.58 : 0.32
  const count = Math.max(2, Math.ceil(span / spacing))
  return Array.from({ length: count }, (_, k) => {
    if (!k) return a
    const t = k / count,
      u = 1 - t
    return a.map((v, j) =>
      // Leave the deck edge linear across extra underwater samples.
      x < pressureForward && (j === 2 || j === 3)
        ? v + (b[j] - v) * t
        : v +
          (b[j] - v) * t * t * (3 - 2 * t) +
          span * t * u * (u * tangent(i, j) - t * tangent(i + 1, j)),
    )
  })
})

// Keep the same seam without cutting every deck board and every
// triangulated vent web at the additional tank and counter sections.
export const deckStations = stations.filter(
  (st) => st[0] >= pressureForward || designStations.includes(st),
)

export function section(x: number) {
  const i = stations.findIndex((row) => row[0] >= x)
  if (i < 1) return stations[i === 0 ? 0 : stations.length - 1]
  const a = stations[i - 1],
    b = stations[i]
  return a.map((v, j) => v + ((b[j] - v) * (x - a[0])) / (b[0] - a[0]))
}

// Pressure frames and estimated local X of each opening. See docs/interior.md.
// Positive Z is starboard. Door centres in the dished plates favour port.
export const divisions = [
  { frame: 16.5, x: -15.1, z: 0, dish: 0 },
  { frame: 29, x: -7.75, z: 0, dish: 0 },
  { frame: 39, x: -1.65, z: -0.32, dish: -0.41 },
  { frame: 50.5, x: 5.4, z: -0.32, dish: 0.42 },
  { frame: 63, x: 13.2, z: 0, dish: 0 },
]
export const passage = {
  round: 31.75 * 0.0254,
  width: 21.625 * 0.0254,
  height: 57 * 0.0254,
  towerFloor: 0.62,
  towerRailZ: 0.378,
  trunkRailZ: 0.248,
  skirt: 1.65,
}

// A 01015. See docs/phase-51/registration.md. Section guides are scaled
// estimates, with the existing exterior as an upper bound on each radius.
export const cabinSections = [
  [-25.9, 1.18],
  [-21.4, 1.68],
  [-16.6, 2.01],
  [-10.75, 2.19],
  [-1.9, 2.35],
  [5.7, 2.35],
  [8.4, 2.245],
  [17.35, 1.88],
  [24.6, 1.48],
]
export const flats = [-2.29, -2.25, -1.96, -1.96, -1.89, -2.22]
export const frames = { pitch: 23.5 * 0.0254, depth: 7.75 * 0.0254, bulb: 2.375 * 0.0254 }
export const towerRadii = {
  side: 2.26,
  nose: 0.575,
  plate: 0.032,
  length: 2.95,
  beam: 1.76,
  roof: 0.03,
  heightAboveHull: 2.63,
  forward: 3.53,
}

// Concealed cut in the weather deck inside the flared fairwater.
// Both the slotted boards and their dark backing stop at the tower.
export const towerCut = {
  aft: towerRadii.forward - towerRadii.length,
  fore: towerRadii.forward,
  half: towerRadii.beam / 2,
}

// Forward accommodation. See docs/phase-51a/registration.md. The structural
// margin, sunken trench cover and temporary walking boards are distinct.
export const foreRoom = {
  aft: divisions[4].x,
  face: 21.12,
  limit: 20.735,
  tiers: [-1.947, -1.246],
  bays: [15.13, 17.04, 18.95],
  front: 0.646,
  back: 1.291,
  trench: -2.46,
  boards: -1.842,
  boardAft: 13.53,
  boardFore: 20.39,
  reloadAft: 13.51,
  reloadLength: 6.96,
  radius: 0.266,
  upperZ: 0.287,
  upperY: -2.161,
  lower: [
    [0.283, -2.793],
    [0.847, -2.682],
  ],
  tubeZ: 0.49,
  tubeY: [-0.855, -1.775],
}

// G A 01015, room 5. See docs/phase-51b/registration.md.
export const accommodation = {
  throat: divisions[3].x,
  end: divisions[4].x,
  radio: 5.63,
  listening: 7.21,
  captain: 6.45,
  ward: 8.44,
  opposite: 8.65,
  chiefs: 10.57,
  stores: 12.47,
  front: 0.335,
  back: 1.515,
  top: -0.174,
  lower: -1.544,
  upper: -0.94,
}

// Room III. Registered yard plan and reconstructed furniture clearances,
// see docs/phase-51e/audit.md. Plate diameters from the British survey.
export const pettyMess = {
  partitions: [-5.92, -4.135, -2.35],
  inboard: 0.51,
  outboard: 1.15,
  tiers: [0.38, 1.11],
  plates: [11.5, 11.5, 8].map((inches) => inches * 0.0254),
} as const

// A 01015, approximate room-side face and axis of the single closed aft housing.
export const aftHousing = { x: -22.53, y: -0.97, radius: 0.35 }
