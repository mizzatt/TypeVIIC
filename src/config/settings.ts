import { instruments, type Scope } from './dimensions.ts'

export const ocean = {
  radius: 2600,
  skyRadius: 3100,
  sun: [-0.89, 0.39, -0.14] as const,
  swell: 0.13,
  heave: 0.085,
  roll: 0.012,
  pitch: 0.002,
  airFog: 0.0028,
  waterFog: 0.0093,
}
// Cinematic displacement from the calm surface datum, in metres.
export const attackScope = instruments.attack
// Artistic clearance of the window centre over mean sea. Keep above
// the full swell envelope plus half the height of the larger pane.
export const viewingClearance = 0.65
export const viewingDepth = (scope: Scope) => scope.top - scope.windowDrop - viewingClearance
export const immersionDepth = Math.min(...Object.values(instruments).map(viewingDepth))
export const knot = 1852 / 3600 // U 570 engine-room card, ONI II.C.1
export const dive = {
  depths: { Surface: 0, Periscope: viewingDepth(attackScope), Submerged: 35, Deep: 105 },
  speeds: { Surface: 17.8 * knot, Periscope: 6 * knot, Submerged: 8 * knot, Deep: 4.5 * knot },
  minimumSeconds: 4,
  secondsPerRootMetre: 2.35,
  maxPitch: 0.245,
  originInterval: 2048,
}
export const camera = {
  verticalFov: 29,
  near: 0.12,
  far: 4000,
  minRadius: 12,
  maxRadius: 98,
  azimuth: 0.685,
  elevation: 0.137,
  target: [7.6, 1.6, 0] as const,
}
export const presets = {
  Low: { density: 0.75, shadows: 0, mesh: 100, layers: 2, spray: 240, motes: 480 },
  Medium: { density: 1, shadows: 1024, mesh: 190, layers: 3, spray: 640, motes: 1280 },
  High: { density: 1.6, shadows: 2048, mesh: 300, layers: 4, spray: 1280, motes: 2560 },
}
export type Quality = keyof typeof presets

export const firstPerson = {
  hatchPitch: 1.36,
  landingPitch: -0.13,
  verticalFov: 68,
  opticalFov: 23,
  near: 0.023,
  sensitivity: 0.00235,
  walkSpeed: 1.64,
  runSpeed: 3.15,
  crouchSpeed: 0.91,
  standingHeight: 1.7272,
  crouchedHeight: 1.19,
  standingEye: 1.562,
  crouchedEye: 1.078,
}
