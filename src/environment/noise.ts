import * as T from 'three'

// A seamless value field and its two derivatives for both sky and water.
export function noiseTexture() {
  const size = 512,
    cells = 64
  let seed = 1327
  const field = Float32Array.from({ length: cells * cells }, () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  })
  const data = new Uint8Array(size * size * 4)
  const value = (x: number, y: number) => field[(y % cells) * cells + (x % cells)]
  const smooth = (x: number) => x * x * (3 - 2 * x)
  const mix = T.MathUtils.lerp
  for (let i = 0; i < size * size; i++) {
    const x = ((i % size) * cells) / size,
      y = (Math.floor(i / size) * cells) / size
    const a = Math.floor(x),
      b = Math.floor(y),
      u = x - a,
      v = y - b
    const l = value(a, b),
      r = value(a + 1, b),
      t = value(a, b + 1),
      q = value(a + 1, b + 1)
    data[4 * i] = 127 + 500 * u * (1 - u) * mix(r - l, q - t, smooth(v))
    data[4 * i + 1] = 127 + 500 * v * (1 - v) * mix(t - l, q - r, smooth(u))
    data[4 * i + 2] = 255 * mix(mix(l, r, smooth(u)), mix(t, q, smooth(u)), smooth(v))
    data[4 * i + 3] = 255
  }
  const texture = new T.DataTexture(data, size, size)
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.generateMipmaps = true
  texture.magFilter = T.LinearFilter
  texture.minFilter = T.LinearMipmapLinearFilter
  texture.needsUpdate = true
  return texture
}
