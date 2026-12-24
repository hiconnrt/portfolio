import { $ } from '../../ui'
import { ease } from '../director'

// The numbers index the project names below. Learning is a status, never a score.
const names = ['JM Safe', 'Simulator', 'Bluewire Tech', 'Tech Your Future', 'JARVIS', 'CS4CS']
const tools = [
  ['Gemini API', [0]],
  ['TypeScript', [0, 1]],
  ['Express', [0]],
  ['Node.js', [0]],
  ['React', [1], true],
  ['Vite', [0, 1]],
  ['Tailwind CSS', [0, 1]],
  ['Bootstrap', [2]],
  ['HTML', [2]],
  ['CSS', [2]],
  ['Poe', [3]],
  ['Prompt design', [3]],
  ['Python', [4, 5]],
  ['Vision', [4], true],
  ['Gestures', [4], true],
  ['Forensics', [5]],
]
export function build(kit) {
  const section = $('#skills'),
    map = document.createElement('div')
  map.className = 'map'
  map.innerHTML =
    '<svg aria-hidden="true"></svg><div class="tools"></div><div class="destinations"></div><p aria-live="polite"></p>'
  section.append(map)
  const list = $('.caps'),
    dialog = document.createElement('dialog')
  dialog.className = 'inventory'
  dialog.setAttribute('data-lenis-prevent', '')
  dialog.setAttribute('aria-label', 'Skills and tools')
  dialog.innerHTML = '<button>Close</button>'
  dialog.append(list)
  document.body.append(dialog)
  const more = document.createElement('button')
  more.textContent = 'Full skills list'
  more.className = 'link'
  section.append(more)
  more.onclick = () => dialog.showModal()
  dialog.querySelector('button').onclick = () => dialog.close()
  const ends = names.map((name) => {
    const node = document.createElement('span')
    node.textContent = name
    map.querySelector('.destinations').append(node)
    return node
  })
  const paths = [],
    svg = map.querySelector('svg')
  const nodes = tools.map(([name, indices, learning], i) => {
    const node = document.createElement('button')
    node.innerHTML = name + (learning ? '<small>Learning</small>' : '')
    node.setAttribute(
      'aria-label',
      name + (learning ? ', learning' : '') + ', ' + indices.map((j) => names[j]).join(', '),
    )
    map.querySelector('.tools').append(node)
    for (const j of indices) {
      const link = document.createElementNS('http://www.w3.org/2000/svg', 'path')
      link.setAttribute('pathLength', '1')
      svg.append(link)
      paths.push({ i, j, link })
    }
    node.onpointerenter = node.onclick = node.onfocus = () => activate(i)
    return node
  })
  function activate(i) {
    const [name, indices, learning] = tools[i]
    ends.forEach((node, j) => node.classList.toggle('lit', indices.includes(j)))
    nodes.forEach((node, j) => node.setAttribute('aria-pressed', i === j))
    paths.forEach((p) => p.link.classList.toggle('lit', p.i === i))
    map.querySelector('p').textContent =
      name + (learning ? ' · Learning' : '') + ' → ' + indices.map((j) => names[j]).join(' / ')
  }
  function layout() {
    const box = map.getBoundingClientRect()
    const pos = (el) => {
      const r = el.getBoundingClientRect()
      return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top]
    }
    for (const { i, j, link } of paths) {
      const [x, y] = pos(nodes[i]),
        [a, b] = pos(ends[j])
      link.setAttribute(
        'd',
        'M' +
          x +
          ' ' +
          y +
          ' Q' +
          (0.65 * x + 0.35 * a) +
          ' ' +
          (0.21 * y + 0.79 * b) +
          ' ' +
          a +
          ' ' +
          b,
      )
    }
  }
  const observer = new ResizeObserver(layout)
  observer.observe(map)
  let settled = false
  activate(1)
  return {
    update(f) {
      if (f.t < 8.8 || f.t > 10.6) return
      const s = f.gather * (1 - ease(10.27, 10.52, f.t))
      map.style.setProperty('--draw', s)
      nodes.forEach((node, i) => {
        node.style.translate =
          (1 - s) * (Math.cos(i * 7) * 20) + 'vw ' + (1 - s) * Math.sin(i * 5) * 16 + 'vh'
      })
      if (s === 1 && !settled) layout()
      settled = s === 1
    },
    dispose() {
      observer.disconnect()
      map.remove()
      more.remove()
      section.append(list)
      dialog.remove()
    },
  }
}
