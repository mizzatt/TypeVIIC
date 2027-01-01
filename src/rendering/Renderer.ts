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
    draw(scene: T.Scene, view: T.Camera) {
      const mask = view.layers.mask
      if (!view.layers.isEnabled(0) || !view.layers.isEnabled(1)) {
        renderer.render(scene, view)
        return
      }
      // Share depth, never lights. Otherwise the sun lights the enclosed
      // tower and the cabin lamps change the bridge when the lid moves.
      const clear = renderer.autoClear
      try {
        view.layers.set(0)
        renderer.render(scene, view)
        renderer.autoClear = false
        view.layers.set(1)
        renderer.render(scene, view)
      } finally {
        renderer.autoClear = clear
        view.layers.mask = mask
      }
    },
    dispose: () => renderer.dispose(),
  }
}
