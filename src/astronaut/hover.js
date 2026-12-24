import { CanvasTexture } from 'three'
import { button, localTune } from './layers'
import { ease } from '../film/director'

// The mouse wipes the glass clear where it moves, and the glass closes behind it.
// The face inside sleeps until then.
// A tap, Enter or Space opens the whole glass and keeps it open.
const W = 360,
  H = 340,
  WAKE = 1350,
  SPOT = 116
export function hover({ opts, canvas }) {
  const mask = document.createElement('canvas')
  mask.width = W
  mask.height = H
  const ctx = mask.getContext('2d', { alpha: false }),
    texture = new CanvasTexture(mask)
  texture.generateMipmaps = false
  let over = false,
    point = null,
    last = null,
    open = 0,
    zoom = 0,
    ink = 0,
    seen = 0,
    awake = 0,
    blink = 4200
  button.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return
      over = true
      point = [e.clientX, e.clientY]
    },
    opts,
  )
  button.addEventListener(
    'pointerleave',
    () => {
      over = false
      point = last = null
    },
    opts,
  )
  // Only the spot under the mouse clears. It keeps its size, so the rest of the glass stays shut.
  function stamp(x, y) {
    const r = SPOT,
      grad = ctx.createRadialGradient(x, y, 0, x, y, r)
    grad.addColorStop(0, 'white')
    grad.addColorStop(0.55, 'rgba(255,255,255,.8)')
    grad.addColorStop(1, 'transparent')
    ctx.fillStyle = grad
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }
  return {
    texture,
    update(f, u) {
      const dt = Math.min(60, f.ms),
        rest = 1 - f.still,
        on = localTune || button.getAttribute('aria-pressed') === 'true'
      open = Math.max(0, Math.min(1, open + (on ? dt / 550 : -dt / 700)))
      zoom = Math.max(0, Math.min(1, zoom + (over || on ? dt : -dt) / 600))
      if (ink > 0) {
        ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, dt / 465) + ')'
        ctx.fillRect(0, 0, W, H)
        ink -= dt
        // Eight-bit fading never reaches zero by itself.
        if (ink <= 0) {
          ctx.fillStyle = 'black'
          ctx.fillRect(0, 0, W, H)
        }
        texture.needsUpdate = true
      }
      if (over && point && rest > 0) {
        // Use the glass where it is drawn now, zoom included.
        const box = canvas.getBoundingClientRect(),
          size = u.size.value,
          anchor = u.anchor.value
        const x = ((point[0] - box.left) / box.width - anchor.x) / ((size.x * 143) / 1080)
        const y = (1 - (point[1] - box.top) / box.height - anchor.y) / ((size.y * 132) / 720)
        if (Math.hypot(x, y) < 1.3) {
          const at = [(x * 0.5 + 0.5) * W, (0.5 - y * 0.5) * H]
          const from = last || at,
            steps = Math.max(1, Math.ceil(Math.hypot(at[0] - from[0], at[1] - from[1]) / 34))
          for (let i = 1; i <= steps; i++)
            stamp(
              from[0] + ((at[0] - from[0]) * i) / steps,
              from[1] + ((at[1] - from[1]) * i) / steps,
            )
          last = at
          ink = 2600
          texture.needsUpdate = true
        } else last = null
      }
      u.open.value = f.landing ? 1 - u.standIn.value : rest * open
      // Eyes closed at first. They open after a moment, blink now and then, and close again.
      const watched = f.landing ? f.settle > 0.55 : rest > 0 && (open > 0.6 || ink > 1900)
      seen = watched ? seen + dt : ink > 0 || open > 0 ? Math.min(seen, WAKE - 500) : 0
      if (!watched && ink <= 0 && open === 0) blink = 4200
      let eyes = seen > WAKE ? 1 : 0
      if (eyes && watched) {
        blink -= dt
        if (blink < 120) eyes = 0
        if (blink < 0) blink = 3200 + Math.random() * 3200
      }
      awake += Math.max(-dt / 70, Math.min(dt / (seen > WAKE + 500 ? 90 : 210), eyes - awake))
      // The reflections only dim when the whole glass is open.
      u.lit.value = u.standIn.value ? 0 : ease(0, 1, u.open.value)
      u.awake.value = u.standIn.value ? 1 : ease(0, 1, awake)
      u.rest.value = f.landing ? 0 : rest
      return 0.06 * rest * ease(0, 1, zoom)
    },
    dispose: () => texture.dispose(),
  }
}
