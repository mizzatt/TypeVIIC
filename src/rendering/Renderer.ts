import * as T from 'three'
import { presets, type Quality } from '../config/settings'

export function createRenderer(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false })
  renderer.shadowMap.type = T.PCFShadowMap
  return {
    resize(width: number, height: number, quality: Quality) {
      renderer.setPixelRatio(Math.min(devicePixelRatio, presets[quality].density))
      renderer.setSize(width, height, false)
      renderer.shadowMap.enabled = !!presets[quality].shadows
    },
    draw: (scene: T.Scene, view: T.Camera) => renderer.render(scene, view),
    dispose: () => renderer.dispose(),
  }
}
