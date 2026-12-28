import { OrbitCamera } from '../camera/OrbitCamera'
import { FirstPerson } from '../camera/FirstPerson'
import { Movement } from '../player/Movement'
import { Input } from '../player/Input'
import type { Quality } from '../config/settings'
import { createRenderer } from '../rendering/Renderer'
import { DiveController } from '../simulation/DiveController'
import { Interface } from '../ui/Interface'
import { World } from './World'

export function start(canvas: HTMLCanvasElement) {
  const renderer = createRenderer(canvas)
  const world = new World()
  const camera = new OrbitCamera(canvas)
  const first = new FirstPerson()
  const sim = new DiveController()
  const visitor = new Movement(world.interior.blocks)
  const input = new Input(visitor, sim, first, canvas, () =>
    world.interior.toggleLight(visitor.eye),
  )
  let quality: Quality = 'Medium'
  function resize() {
    renderer.resize(innerWidth, innerHeight, quality)
    camera.resize(innerWidth, innerHeight)
    first.resize(innerWidth, innerHeight)
  }
  function apply(level: Quality) {
    quality = level
    world.environment.quality(level)
    resize()
  }
  function toggle() {
    input.enable(!input.active)
    camera.enable(!input.active)
    canvas.setAttribute(
      'aria-label',
      input.active
        ? 'First person view · click for mouse look'
        : 'Orbit view of a Type VIIC submarine',
    )
  }
  function reset() {
    if (!input.active) camera.reset()
    else {
      visitor.optic = undefined
      visitor.yaw = 0
      visitor.pitch = -0.105
    }
  }
  const ui = new Interface(sim, reset, apply, input, toggle)
  apply(quality)
  window.addEventListener('resize', resize)
  let last = performance.now(),
    frame = 0
  function animate(now: number) {
    const dt = Math.max(0, Math.min((now - last) / 1000, 0.5))
    last = now
    sim.update(dt)
    input.update(dt)
    world.pose(sim)
    world.access(visitor)
    if (input.active) first.follow(visitor, world.model, sim)
    else camera.update(sim, dt)
    const view = input.active ? first.view : camera.view
    world.updateScene(sim, dt, view.position.y)
    ui.update(sim)
    renderer.draw(world.scene, view)
    frame = requestAnimationFrame(animate)
  }
  frame = requestAnimationFrame(animate)
  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('resize', resize)
    input.dispose()
    ui.dispose()
    camera.dispose()
    world.dispose()
    renderer.dispose()
  }
}
