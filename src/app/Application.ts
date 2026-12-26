import { OrbitCamera, type CameraRig } from '../camera/OrbitCamera'
import type { Quality } from '../config/settings'
import { createRenderer } from '../rendering/Renderer'
import { DiveController } from '../simulation/DiveController'
import { Interface } from '../ui/Interface'
import { World } from './World'

export function start(canvas: HTMLCanvasElement) {
  const renderer = createRenderer(canvas)
  const world = new World()
  const camera: CameraRig = new OrbitCamera(canvas)
  const sim = new DiveController()
  let quality: Quality = 'Medium'
  function resize() {
    renderer.resize(innerWidth, innerHeight, quality)
    camera.resize(innerWidth, innerHeight)
  }
  function apply(level: Quality) {
    quality = level
    world.environment.quality(level)
    resize()
  }
  const ui = new Interface(sim, () => camera.reset(), apply)
  apply(quality)
  window.addEventListener('resize', resize)
  let last = performance.now(),
    time = 0,
    frame = 0
  function animate(now: number) {
    const dt = Math.max(0, Math.min((now - last) / 1000, 0.5))
    last = now
    time += dt
    sim.update(dt)
    camera.update(sim.depth, dt)
    world.update(time, sim.depth, camera.view.position.y)
    ui.update(sim)
    renderer.draw(world.scene, camera.view)
    frame = requestAnimationFrame(animate)
  }
  frame = requestAnimationFrame(animate)
  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('resize', resize)
    ui.dispose()
    camera.dispose()
    world.dispose()
    renderer.dispose()
  }
}
