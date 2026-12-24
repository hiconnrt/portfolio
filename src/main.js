import { setup, $ } from './ui'
import { intro, ready, localTune } from './astronaut/layers'

setup()
intro()
const root = document.documentElement,
  mode = $('#mode')
const canvas = document.createElement('canvas')
canvas.setAttribute('aria-hidden', 'true')
const canRun =
  !matchMedia('(prefers-reduced-motion:reduce)').matches &&
  !navigator.connection?.saveData &&
  !(navigator.deviceMemory < 3) &&
  window.WebGL2RenderingContext
let dispose,
  context,
  busy = false
function plain() {
  if (context?.isContextLost()) mode.hidden = true
  dispose?.()
  dispose = null
  mode.textContent = 'Film view'
}
async function toggle(want, save) {
  if (busy) return
  if (save)
    try {
      localStorage.setItem('java-view', want ? 'film' : 'plain')
    } catch {}
  if (!want) {
    const id = $('.track [aria-current]')?.hash
    plain()
    if (id) $(id)?.scrollIntoView({ block: 'start' })
    return
  }
  if (!canRun) return
  context ??= canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    powerPreference: 'high-performance',
  })
  if (!context) return
  busy = true
  try {
    const { start } = await import('./film/stage')
    await Promise.all([document.fonts.ready, ready])
    dispose = await start(canvas, context, plain)
    mode.hidden = false
    mode.textContent = 'Plain view'
  } catch (err) {
    plain()
    root.classList.remove('film')
    console.error(err)
  }
  busy = false
}
mode.onclick = () => toggle(!dispose, true)
canvas.addEventListener('webglcontextrestored', () => {
  mode.hidden = false
  mode.textContent = 'Film view'
})
let pref
try {
  pref = localStorage.getItem('java-view')
} catch {}
if (canRun && pref === 'plain' && !localTune) {
  mode.hidden = false
  plain()
} else toggle(true)
