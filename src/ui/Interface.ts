import { modes, type DiveController } from '../simulation/DiveController'
import { dive, type Quality } from '../config/settings'

const byId = (id: string) => document.getElementById(id)!
export class Interface {
  private events = new AbortController()
  private state = byId('state')
  private depth = byId('depth')
  private progress = byId('progress')
  private modes = modes.map((mode) => byId(mode.toLowerCase()) as HTMLButtonElement)
  constructor(sim: DiveController, reset: () => void, quality: (level: Quality) => void) {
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
    this.modes.forEach((button, i) => {
      const mode = modes[i]
      button.title =
        mode +
        (mode === 'Periscope' ? ' depth' : ' running') +
        ' · ' +
        dive.depths[mode].toFixed(1) +
        ' m'
      click(button, () => {
        if (sim.request(mode)) this.update(sim)
      })
    })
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
        if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return
        if (event.code === 'KeyR') reset()
        if (event.code === 'KeyF') void fullscreen()
      },
      options,
    )
  }
  update(sim: DiveController) {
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
