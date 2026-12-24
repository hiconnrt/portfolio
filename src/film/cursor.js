import { gsap } from 'gsap'
import '../styles/cursor.css'

// Only take over once a mouse has actually moved on this film.
export function cursor(opts) {
  const fine = matchMedia(
    '(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)',
  )
  if (!fine.matches || navigator.maxTouchPoints > 0) return
  const root = document.documentElement
  const node = document.createElement('div'),
    glow = document.createElement('div')
  node.className = 'singularity'
  glow.className = 'halo'
  node.innerHTML = '<span>Open</span>'
  for (const part of [node, glow]) part.setAttribute('aria-hidden', 'true')
  document.body.append(glow, node)
  let x,
    y,
    gx,
    gy,
    magnet,
    active = false
  const translate = (el, x, y) => {
    el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'
  }
  function release() {
    magnet?.style.removeProperty('translate')
    magnet = null
  }
  function hide() {
    active = false
    root.classList.remove('custom-pointer')
    node.classList.remove('press')
    release()
  }
  function move(e) {
    if (
      e.pointerType !== 'mouse' ||
      !fine.matches ||
      e.target.closest('dialog,input,textarea,select,[contenteditable]')
    )
      return hide()
    x = e.clientX
    y = e.clientY
    translate(node, x, y)
    if (!active) {
      gx = x
      gy = y
      translate(glow, gx, gy)
      active = true
      root.classList.add('custom-pointer')
    }
    const el = e.target.closest('a,button')
    const mode =
      el?.id === 'reveal'
        ? 'suit'
        : el?.closest('.proj__shot')
          ? 'shot'
          : el?.matches('.social')
            ? 'icon'
            : el
              ? 'link'
              : ''
    if (node.dataset.mode !== mode) node.dataset.mode = mode
    const next = el && !el.closest('.track,.skill-rows,.proj__shot,#reveal') ? el : null
    if (next !== magnet) {
      release()
      magnet = next
    }
    if (magnet) {
      const r = magnet.getBoundingClientRect()
      const pull = (d, w) => Math.min(4, Math.max(-4, (d / w - 0.5) * 9))
      magnet.style.translate = pull(x - r.left, r.width) + 'px ' + pull(y - r.top, r.height) + 'px'
    }
  }
  function trail(_, ms) {
    if (!active) return
    const mix = 1 - Math.exp(-ms / 68)
    gx += (x - gx) * mix
    gy += (y - gy) * mix
    translate(glow, gx, gy)
  }
  gsap.ticker.add(trail)
  document.addEventListener('pointermove', move, opts)
  document.addEventListener(
    'pointerover',
    (e) => {
      if (active) move(e)
    },
    opts,
  )
  document.addEventListener('pointerdown', () => node.classList.add('press'), opts)
  document.addEventListener('pointerup', () => node.classList.remove('press'), opts)
  document.addEventListener('pointerleave', hide, opts)
  document.addEventListener('keydown', hide, opts)
  window.addEventListener('blur', hide, opts)
  fine.addEventListener('change', hide, opts)
  return () => {
    hide()
    gsap.ticker.remove(trail)
    node.remove()
    glow.remove()
  }
}
