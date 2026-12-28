import * as T from 'three'

// Original linework. The scales are illustrative and carry no operating units.
export function printed(scale: boolean) {
  if (typeof document === 'undefined') return null
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const g = canvas.getContext('2d')!
  g.fillStyle = scale ? '#eee9d8' : '#e7d8b9'
  g.fillRect(0, 0, 512, 512)
  g.strokeStyle = g.fillStyle = '#232a29'
  if (scale) {
    g.translate(256, 256)
    g.textAlign = 'center'
    for (const radius of [231, 218, 174]) {
      g.lineWidth = radius === 218 ? 3 : 1
      g.beginPath()
      g.arc(0, 0, radius, 0, Math.PI * 2)
      g.stroke()
    }
    for (let j = 0; j <= 80; j++) {
      const a = -2.4 + j * 0.06
      g.save()
      g.rotate(a)
      g.lineWidth = j % 10 === 0 ? 4 : j % 5 === 0 ? 3 : 1.7
      g.beginPath()
      g.moveTo(0, -216)
      g.lineTo(0, j % 5 ? -203 : -181)
      g.stroke()
      g.restore()
      if (j % 10 === 0) {
        g.font = 'bold 29px Georgia,serif'
        g.fillText(String(j / 10), 147 * Math.sin(a), -147 * Math.cos(a) + 10)
      }
    }
    g.lineWidth = 3
    g.beginPath()
    g.arc(0, 0, 188, -1.571 + 1.85, -1.571 + 2.35)
    g.strokeStyle = '#902c17'
    g.stroke()
    for (const u of [-90, 90]) {
      g.beginPath()
      g.arc(u, 0, 6, 0, Math.PI * 2)
      g.fill()
    }
  } else {
    // Chart paper, ruled border, plotting grid and compass rose.
    g.strokeStyle = '#635742'
    for (let i = 0; i <= 20; i++) {
      g.lineWidth = i % 5 ? 0.6 : 1.7
      const d = 16 + 24 * i
      g.beginPath()
      g.moveTo(16, d)
      g.lineTo(496, d)
      g.moveTo(d, 16)
      g.lineTo(d, 496)
      g.stroke()
    }
    g.translate(166, 290)
    for (let j = 0; j < 64; j++) {
      g.rotate(Math.PI / 32)
      g.beginPath()
      g.moveTo(0, 106)
      g.lineTo(0, j % 8 ? 95 : 0)
      g.stroke()
    }
    for (const r of [95, 105]) {
      g.beginPath()
      g.arc(0, 0, r, 0, 2 * Math.PI)
      g.stroke()
    }
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
