import { CanvasTexture } from 'three'
import { button, localTune } from './layers'
import { ease } from '../film/director'
export function trail({ opts, query }) {
  const mask = document.createElement('canvas')
  mask.width = 360
  mask.height = 340
  const ctx = mask.getContext('2d', { alpha: false }),
    texture = new CanvasTexture(mask)
  texture.generateMipmaps = false
  let point,
    press = false,
    hover = false,
    zoom = 0,
    lamp = 0,
    gate = 0,
    latched = 0,
    down,
    moved = false
  function mark(e) {
    const r = button.getBoundingClientRect()
    point = [((e.clientX - r.left) * 360) / r.width, ((e.clientY - r.top) * 340) / r.height]
    if (down && Math.hypot(down.x - e.clientX, down.y - e.clientY) > 6) moved = true
    hover = true
  }
  button.addEventListener(
    'pointerdown',
    (e) => {
      down = { x: e.clientX, y: e.clientY }
      moved = false
      press = true
      mark(e)
    },
    opts,
  )
  button.addEventListener(
    'pointermove',
    (e) => {
      if (press || e.pointerType === 'mouse') mark(e)
    },
    opts,
  )
  function release(e) {
    press = false
    down = null
    if (e.pointerType !== 'mouse') hover = false
  }
  button.addEventListener(
    'pointerleave',
    () => {
      hover = false
    },
    opts,
  )
  button.addEventListener('pointercancel', release, opts)
  button.addEventListener('pointerup', release, opts)
  button.addEventListener(
    'click',
    (e) => {
      if (moved && e.detail) {
        e.stopImmediatePropagation()
        moved = false
      }
    },
    { ...opts, capture: true },
  )
  const hint = matchMedia('(pointer:coarse)').matches && !query.has('capture')
  let start = 0
  return {
    texture,
    update(f, u) {
      if (!start) start = f.time
      const dt = Math.min(60, f.ms),
        age = f.time - start
      const glint = hint && age > 1.3 && age < 2.1 && f.t < 0.02
      const on = button.getAttribute('aria-pressed') === 'true' || localTune
      const active = hover || on || glint
      const rest = 1 - f.still
      lamp = Math.max(0, Math.min(1, lamp + dt * (active ? 1 / 120 : -1 / 900)))
      // Let the shrinking trail close the glass before the edge light switches off.
      if (active && lamp === 1) gate = 1
      if (!active) gate = ease(0, 0.14, lamp) * gate
      latched = Math.max(0, Math.min(1, latched + ((on && lamp === 1 ? 1 : -0.7) * dt) / 590))
      zoom = Math.max(0, Math.min(1, zoom + ((active ? 1 : -1) * dt) / 600))
      ctx.fillStyle = 'rgba(0,0,0,' + Math.min(1, dt / 465) + ')'
      ctx.fillRect(0, 0, 360, 340)
      if (glint || (hover && point)) {
        const [x, y] = glint ? [40 + (age - 1.3) * 350, 115] : point
        const r = glint ? 86 : 158
        const grad = ctx.createRadialGradient(x, y, 0, x, y, r)
        grad.addColorStop(0, 'white')
        grad.addColorStop(0.65, 'rgba(255,255,255,.65)')
        grad.addColorStop(1, 'transparent')
        ctx.fillStyle = grad
        ctx.fillRect(x - r, y - r, r * 2, r * 2)
      }
      texture.needsUpdate = true
      u.lamp.value = f.landing ? 1 : rest * lamp
      u.gate.value = f.landing ? 1 : rest * gate
      u.clearance.value = f.landing ? 1 : rest * ease(0, 1, latched)
      return 0.06 * rest * ease(0, 1, zoom)
    },
  }
}
export function particles() {
  const c = document.createElement('canvas')
  c.width = 680
  c.height = 240
  const ctx = c.getContext('2d')
  ctx.font = '900 216px Mona'
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'center'
  ctx.fillText('JAVA', 340, 128)
  const pixels = ctx.getImageData(0, 0, 680, 240).data
  ctx.clearRect(0, 0, 680, 240)
  ctx.fillStyle = '#FCFAF9'
  ctx.shadowBlur = 9
  ctx.shadowColor = '#F0A868'
  for (let y = 0; y < 240; y += 8)
    for (let x = 0; x < 680; x += 8) {
      if (pixels[(680 * y + x) * 4 + 3] < 120) continue
      ctx.beginPath()
      ctx.arc(x, y, 1.55 + Math.sin(x * y) * 0.7, 0, Math.PI * 2)
      ctx.fill()
    }
  return new CanvasTexture(c)
}
