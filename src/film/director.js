import { $, all } from '../ui.js'
// Keep local flight time stable when extending the introduction.
const lead = 2
export const scenes = [
  ['top', 0, 1.5, 'Start', 0],
  ['about', 1.5, 3, 'About', 2.4],
  ['work', 3, 9, 'Work', 3.7],
  ['skills', 9, 10.5, 'Skills', 9.75],
  ['experience', 10.5, 12.5, 'Experience', 10.84],
  ['chess', 12.5, 14.5, 'Chess and boxing', 13.04],
  ['contact', 14.5, 15.5, 'Contact', 15.5],
].map(([id, start, end, label, stop]) => ({
  id,
  start: start ? start + lead : 0,
  end: end + lead,
  label,
  stop: stop ? stop + lead : 0,
}))
const projectStart = 2.94,
  projectDuration = 1.2
const stationStart = 10.5,
  stationDuration = 2 / 3
export const length = scenes.at(-1).end
const aliases = {
  builds: 'work',
  education: 'about',
  programs: 'experience',
  credentials: 'experience',
  milestones: 'experience',
}
export const target = (id) => scenes.find((s) => s.id === (aliases[id] || id))?.stop
export const clamp = (x) => Math.min(1, Math.max(0, x))
export function range(a, b, t) {
  return clamp((t - a) / (b - a))
}
export function ease(a, b, t) {
  const x = range(a, b, t)
  return x * x * (3 - 2 * x)
}
export function orbitScale(orbit, index) {
  // Earth arrives from the arc at full size. Other planets grow as they approach.
  const distance = orbit - index - 0.5
  return 1 - ease(0.38, 0.72, index === 0 ? distance : Math.abs(distance))
}
export function frame(progress) {
  const raw = progress * length
  const t = Math.max(0, raw - lead)
  const enter = ease(0.13, 0.56, raw),
    cross = ease(0.99, 1.42, raw),
    center = ease(1.88, 2.46, raw)
  const orbit = (t - projectStart) / projectDuration,
    project = Math.max(0, Math.min(4, Math.floor(orbit))),
    part = orbit - project
  const flight = (t - stationStart) / stationDuration,
    station = Math.max(0, Math.min(2, Math.floor(flight)))
  return {
    t,
    raw,
    cover: 1 - ease(0.02, 0.33, raw),
    right: enter - cross,
    left: cross - center,
    first: ease(0.33, 0.6, raw) - ease(0.96, 1.13, raw),
    second: ease(1.29, 1.54, raw) - ease(1.87, 2.05, raw),
    progress,
    orbit,
    project,
    part,
    flight,
    station,
    zoom: ease(0, 1.99, t),
    dive: ease(1.12, 2.05, t),
    through: ease(1.67, 2.08, t),
    departure: ease(2.64, projectStart, t),
    gather: ease(8.9, 9.42, t),
    heat: ease(10.25, 12.85, t),
    fall: ease(13.35, 13.97, t),
    plunge: ease(13.78, 13.97, t),
    flash: ease(14.17, 14.55, t),
    landing: t >= 14.17,
    day: t < 1.13 || t >= 14.36,
    black: t >= 13.97 && t < 14.17,
    settle: ease(14.49, 14.96, t),
    daylight: ease(14.55, 14.85, t),
    arrival: ease(14.86, 15.08, t),
    approach: ease(11.6, 12.89, t),
    glassBlend: ease(0.54, 1.55, t),
    still: ease(0.02, 0.36, raw),
  }
}
export function interfaceAt(go) {
  const arc = document.createElement('nav')
  arc.className = 'track'
  arc.setAttribute('aria-label', 'Scenes')
  arc.innerHTML =
    '<svg viewBox="0 0 32 300" preserveAspectRatio="none" aria-hidden="true"><path d="M6 0 Q48 150 6 300"/><path d="M6 0 Q48 150 6 300" pathLength="1"/></svg>'
  const dots = scenes.map(({ id, label, stop }, i) => {
    const a = document.createElement('a'),
      s = i / (scenes.length - 1)
    a.href = '#' + id
    a.title = a.ariaLabel = label
    a.style.top = s * 100 + '%'
    a.style.left = 6 + 84 * s * (1 - s) + 'px'
    arc.append(a)
    return a
  })
  document.body.append(arc)
  const line = arc.querySelector('path+path'),
    root = document.documentElement
  const views = [
    $('#suit'),
    $('#about'),
    ...all('.proj'),
    $('#skills'),
    ...all('.prog'),
    $('#chess'),
    $('#contact'),
  ]
  const lines = all('.statements p'),
    programs = all('.prog')
  let lastDaylight, lastScene, lastProject
  const panels = [$('#work'), $('#experience')]
  const rail = document.createElement('nav')
  rail.className = 'project-rail'
  rail.setAttribute('aria-label', 'Projects')
  const projects = all('.proj')
  const steps = projects.map((el, i) => {
    const button = document.createElement('button')
    const name = el.querySelector('h3').textContent
    button.textContent = i === 1 ? 'Simulator' : name
    button.setAttribute('aria-label', name)
    button.onclick = () => go(lead + projectStart + (i + 0.5) * projectDuration)
    rail.append(button)
    return button
  })
  panels[0].append(rail)
  const pictures = all('.proj__shot img').map((img) => ({
    img,
    srcset: img.srcset,
    loading: img.loading,
    alt: img.alt,
  }))
  const shown = new Map()
  function set(el, v) {
    if (shown.get(el) === v) return
    shown.set(el, v)
    const hide = v <= 0
    if (el.inert !== hide) el.inert = hide
    el.style.visibility = hide ? 'hidden' : 'visible'
    el.style.setProperty('--reveal', v)
  }
  function navigate(e) {
    const a = e.target.closest('a[href^="#"]')
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const at = target(a.hash.slice(1))
    if (at == null) return
    e.preventDefault()
    e.stopPropagation()
    a.closest('dialog')?.close()
    go(at, () => {
      if (a.classList.contains('skip'))
        requestAnimationFrame(() => $('.proj__open').focus({ preventScroll: true }))
    })
  }
  // The inactive panels are inert. Tab across their boundaries in reading order.
  const runs = [
    [all('.proj:not(.proj--next)'), projectStart, projectDuration],
    [all('.prog'), stationStart, stationDuration],
  ]
  function tabPanel(e) {
    if (e.key !== 'Tab' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return
    const current = e.target.closest('.proj, .prog')
    if (!current) return
    const controls = (el) => [...el.querySelectorAll('a[href], button:not([hidden])')]
    const step = e.shiftKey ? -1 : 1
    if (e.target !== controls(current).at(step === 1 ? -1 : 0)) return
    for (const [panels, start, duration] of runs) {
      const i = panels.indexOf(current)
      const next = i + step
      if (i < 0 || !panels[next]) continue
      e.preventDefault()
      const dest = controls(panels[next]).at(step === 1 ? 0 : -1)
      go(
        lead + start + (next + 0.5) * duration,
        () => {
          requestAnimationFrame(() => dest.focus({ preventScroll: true }))
        },
        true,
      )
    }
  }
  document.addEventListener('keydown', tabPanel)
  document.addEventListener('click', navigate)
  return {
    update(f) {
      const { raw, t, orbit, flight, day } = f
      root.classList.toggle('dark', !day)
      const daylight = t < 14.55 ? 1 : f.daylight
      if (daylight !== lastDaylight) root.style.setProperty('--return', daylight)
      lastDaylight = daylight
      root.classList.toggle('eclipse', t > 13.77 && t < 14.87)
      const scene = scenes.findIndex((s) => raw < s.end),
        i = scene < 0 ? 6 : scene
      const s = scenes[i]
      line.style.strokeDashoffset = 1 - (i + range(s.start, s.end, raw)) / 6
      if (i !== lastScene)
        dots.forEach((a, n) => {
          if (n === i) a.setAttribute('aria-current', 'step')
          else a.removeAttribute('aria-current')
        })
      lastScene = i
      const show = (a, b, c, d, x = t) => Math.min(ease(a, b, x), 1 - ease(c, d, x))
      const sequence = [
        f.cover,
        show(1.9, 2.06, 2.62, 2.78),
        ...[0, 1, 2, 3, 4].map((i) => show(0.015, 0.14, 0.86, 0.985, orbit - i)),
        show(8.96, 9.28, 10.25, 10.52),
        ...[0, 1, 2].map((i) => show(0, 0.16, 0.84, 1, flight - i)),
        show(12.36, 12.62, 13.27, 13.5),
        f.arrival,
      ]
      views.forEach((el, n) => set(el, sequence[n] * (1 - ease(0.01, 0.25, f.opening))))
      lines.forEach((line, i) => set(line, i ? f.second : f.first))
      const index = f.project
      const railVisibility = show(2.98, 3.17, 8.76, 8.98) * (1 - ease(0.01, 0.25, f.opening))
      set(rail, railVisibility)
      root.classList.toggle('in-work', railVisibility > 0)
      if (index !== lastProject)
        steps.forEach((a, i) => {
          if (i === index) a.setAttribute('aria-current', 'step')
          else a.removeAttribute('aria-current')
        })
      lastProject = index
      // On a phone a long card must not catch the finger, so it moves along with the page instead.
      if (root.classList.contains('touch'))
        programs.forEach((el, i) => {
          if (flight > i - 0.1 && flight < i + 1.1)
            el.scrollTop = (el.scrollHeight - el.clientHeight) * ease(0.52, 0.78, flight - i)
        })
      if (t > 2.62 && t < 9) {
        for (const item of pictures.slice(index, index + 2)) {
          const img = item.img
          if (!img.dataset.fullSize || img.getAttribute('srcset') === img.dataset.fullSize) continue
          img.loading = 'eager'
          img.srcset = img.dataset.fullSize
          img.alt = img.dataset.filmAlt || item.alt
        }
      }
      panels[0].inert = t < 2.96 || t >= 9
      panels[1].inert = t < 10.5 || t >= 12.5
    },
    dispose() {
      arc.remove()
      rail.remove()
      for (const { img, srcset, loading, alt } of pictures) {
        img.loading = loading
        img.srcset = srcset
        img.alt = alt
      }
      root.classList.remove('in-work')
      document.removeEventListener('keydown', tabPanel)
      document.removeEventListener('click', navigate)
      for (const el of [...lines, ...views, ...panels]) {
        el.inert = false
        el.style.removeProperty('visibility')
      }
      root.classList.remove('dark', 'eclipse')
    },
  }
}
