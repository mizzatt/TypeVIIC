import { Movement } from './Movement.ts'
import type { FirstPerson } from '../camera/FirstPerson.ts'
import type { DiveController } from '../simulation/DiveController.ts'

export class Input {
  private keys = new Set<string>()
  private events = new AbortController()
  active = false
  constructor(
    readonly visitor: Movement,
    readonly sim: DiveController,
    camera: FirstPerson,
    canvas: HTMLCanvasElement,
    dim: () => void,
  ) {
    const options = { signal: this.events.signal }
    const clear = () => this.keys.clear()
    window.addEventListener('blur', clear, options)
    document.addEventListener('pointerlockchange', clear, options)
    document.addEventListener('focusin', clear, options)
    window.addEventListener('keyup', (e) => this.keys.delete(e.code), options)
    window.addEventListener(
      'keydown',
      (e) => {
        if (!this.active || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return
        if (!e.repeat) {
          if (e.key === 'Control' || e.code === 'KeyC') visitor.toggleCrouch()
          if (e.code === 'KeyL' && visitor.insideView && !visitor.climb) dim()
          if (e.code === 'KeyE') this.action()?.use()
        }
        if (!e.ctrlKey) this.keys.add(e.code)
      },
      options,
    )
    canvas.addEventListener(
      'click',
      () => {
        if (this.active && !document.pointerLockElement)
          void canvas.requestPointerLock?.()?.catch(() => {})
      },
      options,
    )
    canvas.addEventListener(
      'mousemove',
      (e) => {
        if (this.active && (document.pointerLockElement === canvas || e.buttons === 1))
          camera.look(visitor, e.movementX, e.movementY)
      },
      options,
    )
  }
  action() {
    const s = this.sim
    return this.visitor.action(
      !s.busy && s.mode === 'Surface',
      !s.busy && s.mode === 'Periscope' ? s.selected : undefined,
    )
  }
  enable(on: boolean) {
    this.active = on
    this.keys.clear()
    if (!on) {
      this.visitor.optic = undefined
      if (document.pointerLockElement) document.exitPointerLock()
    }
  }
  update(dt: number) {
    const w = this.visitor
    if (this.sim.busy) w.optic = undefined
    const key = (k: string) => Number(this.keys.has('Key' + k))
    w.update(
      key('W') - key('S'),
      key('D') - key('A'),
      dt,
      this.keys.has('ShiftLeft') || this.keys.has('ShiftRight'),
    )
  }
  dispose() {
    this.enable(false)
    this.events.abort()
  }
}
