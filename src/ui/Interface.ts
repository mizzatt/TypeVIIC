import type { Input } from '../player/Input'
import type { Mode } from '../simulation/DiveController'
import { modes, type DiveController } from '../simulation/DiveController'
import { knot, type Quality } from '../config/settings'

const byId = (id: string) => document.getElementById(id)!
export class Interface {
  private events = new AbortController()
  private state = byId('state')
  private depth = byId('depth')
  private speed = byId('speed')
  private progress = byId('progress')
  private modes = modes.map((mode) => byId(mode.toLowerCase()) as HTMLButtonElement)
  constructor(
    sim: DiveController,
    reset: () => void,
    quality: (level: Quality) => void,
    private input: Input,
    toggle: () => void,
  ) {
    const options = { signal: this.events.signal }
    document
      .querySelectorAll('button svg,.hints svg')
      .forEach((el) => el.setAttribute('viewBox', '0 0 24 24'))
    const click = (el: HTMLElement, fn: () => void) => el.addEventListener('click', fn, options)
    const fullscreen = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen()
        else await document.documentElement.requestFullscreen()
      } catch {
        showError('Fullscreen is unavailable in this browser window.')
      }
    }
    document.addEventListener(
      'fullscreenchange',
      () => {
        const label = document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen'
        byId('fullscreen').title = label + ' (F)'
        byId('fullscreen').setAttribute('aria-label', label)
      },
      options,
    )
    const changeView = () => {
      toggle()
      byId('explore').querySelector('span')!.textContent = input.active ? 'Orbit' : 'Explore'
      byId('walk').hidden = !input.active
      document.body.classList.toggle('aboard', input.active)
      this.update(sim)
    }
    click(byId('explore'), changeView)
    const dialog = byId('return') as HTMLDialogElement
    let pending: Mode
    dialog.addEventListener(
      'close',
      () => {
        if (dialog.returnValue === 'dive') {
          input.visitor.returnInside()
          sim.request(pending)
          this.update(sim)
        }
      },
      options,
    )
    this.modes.forEach((button, i) => {
      const mode = modes[i]
      button.title =
        mode +
        (mode === 'Periscope' ? ' depth' : ' running') +
        ' · ' +
        sim.depthFor(mode).toFixed(1) +
        ' m'
      click(button, () => {
        if (input.visitor.outside && mode !== 'Surface') {
          pending = mode
          dialog.returnValue = ''
          dialog.showModal()
          return
        }
        if (sim.request(mode)) this.update(sim)
      })
    })
    for (const id of ['attack', 'search'] as const) {
      const choice = byId(id)
      click(choice, () => {
        byId('optics').hidePopover()
        if (!sim.selectScope(id)) return
        byId('selected').textContent = choice.textContent
        choice.setAttribute('aria-pressed', 'true')
        byId(id === 'attack' ? 'search' : 'attack').setAttribute('aria-pressed', 'false')
        byId('periscope').title = 'Periscope depth · ' + sim.depthFor('Periscope').toFixed(1) + ' m'
        this.update(sim)
      })
    }
    click(byId('reset'), reset)
    click(byId('fullscreen'), fullscreen)
    const levels = document.querySelectorAll<HTMLButtonElement>('#quality button')
    levels.forEach((button) =>
      click(button, () => {
        quality(button.innerText as Quality)
        levels.forEach((el) => el.setAttribute('aria-pressed', String(button === el)))
      }),
    )
    window.addEventListener(
      'keydown',
      (event) => {
        if (dialog.open) return
        if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return
        if (event.code === 'KeyV') changeView()
        if (event.code === 'KeyR') reset()
        if (event.code === 'KeyF') void fullscreen()
      },
      options,
    )
  }
  update(sim: DiveController) {
    if (this.input.active) {
      const w = this.input.visitor,
        action = this.input.action()
      const text = action ? 'E   ·   ' + action.label : w.hint()
      const prompt = byId('prompt')
      if (prompt.textContent !== text) {
        prompt.textContent = text
        prompt.classList.toggle('ready', !!action)
      }
      const heading = Math.round(w.yaw / (Math.PI / 2))
      const facing = ['Bow', 'Starboard', 'Stern', 'Port'][((heading % 4) + 4) % 4]
      const room = w.optic ? w.room : w.room + '  ·  ' + facing
      if (byId('room').textContent !== room) byId('room').textContent = room
      document.body.classList.toggle('observing', !!w.optic)
    } else document.body.classList.remove('observing')
    const speed = (sim.speed / knot).toFixed(1) + ' kn'
    if (this.speed.textContent !== speed) this.speed.textContent = speed
    const depth = sim.depth.toFixed(1) + ' m'
    if (this.depth.textContent !== depth) this.depth.textContent = depth
    const label = sim.busy
      ? (sim.state === 'Submerging'
          ? 'Diving'
          : sim.target === 'Surface'
            ? 'Surfacing'
            : 'Ascending') +
        ' → ' +
        sim.target
      : sim.mode
    const percent = sim.busy ? Math.floor(sim.progress * 100) + '%' : ''
    if (this.progress.textContent !== percent) this.progress.textContent = percent
    if (this.state.textContent === label) return
    this.state.textContent = label
    byId('instrument').toggleAttribute('disabled', sim.busy)
    if (sim.busy) byId('optics').hidePopover()
    this.state.closest('.status')!.classList.toggle('busy', sim.busy)
    this.modes.forEach((button, i) => {
      button.disabled = sim.busy
      button.setAttribute('aria-pressed', String(sim.mode === modes[i]))
      button.classList.toggle('destination', sim.busy && sim.target === modes[i])
    })
  }
  dispose() {
    this.events.abort()
  }
}
export function showError(message: string) {
  const el = byId('error')
  el.textContent = message
  el.hidden = false
}
