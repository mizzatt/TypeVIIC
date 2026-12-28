import * as T from 'three'

// Conservative surface samples in vessel space. A separable tent filter gives
// a local occupancy field, shared by the fixed shell and all six rooms.
// Doors and lids are movable and must not leave a permanent imprint.
export function cabinOcclusion(groups: T.Group[]) {
  const width = 816,
    height = 128,
    depth = 80
  const volume = new Uint8Array(width * height * depth)
  const a = new T.Vector3(),
    b = a.clone(),
    d = a.clone()
  for (const group of groups)
    group.traverse((o) => {
      if (!(o instanceof T.Mesh)) return
      const {
        index,
        attributes: { position },
      } = o.geometry
      for (let i = 0; i < index.count; i += 3) {
        a.fromBufferAttribute(position, index.getX(i))
        b.fromBufferAttribute(position, index.getX(i + 1)).sub(a)
        d.fromBufferAttribute(position, index.getX(i + 2)).sub(a)
        const n = Math.max(1, Math.ceil(20 * Math.max(b.length(), d.length())))
        for (let j = 0; j <= n; j++) {
          const x = a.x + (j * b.x) / n,
            y = a.y + (j * b.y) / n,
            z = a.z + (j * b.z) / n
          for (let k = 0; k <= n - j; k++) {
            const u = Math.floor((x + (k * d.x) / n + 26) * 16)
            const v = Math.floor((y + (k * d.y) / n + 4.8) * 16)
            const w = Math.floor((z + (k * d.z) / n + 2.5) * 16)
            volume[u + width * (v + height * w)] = 255
          }
        }
      }
    })
  const tmp = new Uint8Array(volume.length)
  for (const [step, size] of [
    [1, width],
    [width, height],
    [width * height, depth],
  ]) {
    for (const [from, to] of [
      [volume, tmp],
      [tmp, volume],
    ]) {
      for (let base = 0; base < volume.length; base += step * size) {
        for (let i = base + step; i < base + (size - 1) * step; i++)
          to[i] = (from[i - step] + from[i] + from[i + step]) / 3
      }
    }
  }
  const field = new T.Data3DTexture(volume, width, height, depth)
  field.format = T.RedFormat
  field.minFilter = field.magFilter = T.LinearFilter
  field.needsUpdate = true
  for (const group of groups)
    group.traverse((o) => {
      if (o instanceof T.Mesh) o.material.userData.field = field
    })
  return field
}
