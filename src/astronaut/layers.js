import { $ } from '../ui'
export const localTune =
  ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) &&
  new URLSearchParams(location.search).has('tune')
const root = document.documentElement
export const button = $('#reveal')
export const glass = $('#glass'),
  suit = $('#shell'),
  face = $('#face')
// An orientation change can cancel an in-flight <picture> selection.
async function decode(img) {
  try {
    await img.decode()
  } catch {
    await new Promise((resolve) => requestAnimationFrame(resolve))
    await img.decode()
  }
}
export const ready = Promise.all([
  decode(glass),
  decode(suit),
  decode(face),
  fetch('/astronaut/astronaut.json').then((r) => r.json()),
]).then(([, , , config]) => {
  root.classList.toggle('placeholder', face.naturalWidth === 1)
  // A stand-in shape is only for the mouse. Keyboards and screen readers wait for the photo.
  if (face.naturalWidth === 1 || config.standIn) {
    button.tabIndex = -1
    button.setAttribute('aria-hidden', 'true')
    button.addEventListener('mousedown', (e) => e.preventDefault())
  }
  button.hidden = false
  fit(config)
  return config
})
export function fit(v) {
  const el = face.style
  el.width = v.scale * 100 + '%'
  el.left = 50 + 100 * v.x + '%'
  el.top = 50 + 100 * v.y + '%'
  el.transform = 'translate(-50%,-50%) rotate(' + v.rotation + 'deg)'
  el.filter =
    'brightness(' + v.brightness + ') contrast(' + v.contrast + ') sepia(' + v.warmth + ')'
}
button.onclick = (e) => {
  if (face.naturalWidth === 1 || (e.pointerType === 'mouse' && e.detail)) return
  const open = button.getAttribute('aria-pressed') !== 'true'
  button.setAttribute('aria-pressed', open)
  root.classList.toggle('unmasked', open)
}
export function intro() {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches || location.search || location.hash)
    return
  try {
    if (sessionStorage.getItem('java-seen')) return
    sessionStorage.setItem('java-seen', '1')
  } catch {
    return
  }
  const meter = $('.meter'),
    control = new AbortController()
  root.classList.add('loading')
  function skip() {
    control.abort()
    root.classList.remove('loading')
  }
  for (const name of ['wheel', 'pointerdown', 'keydown', 'scroll', 'touchstart'])
    addEventListener(name, skip, { signal: control.signal, passive: true })
  setTimeout(skip, 2300)
  let n = 0
  const layout = new Promise((resolve) => requestAnimationFrame(resolve))
  const jobs = [layout, document.fonts.load('900 64px Mona'), ready]
  Promise.all(
    jobs.map((job, i) =>
      job.then(() => {
        n += [15, 25, 60][i]
        meter.style.setProperty('--progress', n)
        meter.querySelector('span').textContent = n + '%'
      }),
    ),
  ).then(() => setTimeout(skip, 440), skip)
}
