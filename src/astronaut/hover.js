import { button, localTune } from './layers'
import { ease } from '../film/director'
// Hovering anywhere on the astronaut opens the visor. A tap or Enter keeps it open.
export function hover({ opts }) {
  let over = false,
    open = 0,
    zoom = 0
  const set = (v) => (e) => {
    if (e.pointerType === 'mouse') over = v
  }
  button.addEventListener('pointerenter', set(true), opts)
  button.addEventListener('pointerleave', set(false), opts)
  return {
    update(f, u) {
      const dt = Math.min(60, f.ms),
        rest = 1 - f.still,
        on = over || localTune || button.getAttribute('aria-pressed') === 'true'
      open = Math.max(0, Math.min(1, open + (on ? dt / 550 : -dt / 700)))
      zoom = Math.max(0, Math.min(1, zoom + (on ? dt : -dt) / 600))
      u.open.value = f.landing ? 1 : rest * open
      return 0.06 * rest * ease(0, 1, zoom)
    },
  }
}
