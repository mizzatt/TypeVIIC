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
export const dive = { depth: 105, seconds: 9 }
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
  Low: { density: 0.75, shadows: 0, mesh: 100, layers: 2 },
  Medium: { density: 1, shadows: 1024, mesh: 190, layers: 3 },
  High: { density: 1.6, shadows: 2048, mesh: 300, layers: 4 },
}
export type Quality = keyof typeof presets
