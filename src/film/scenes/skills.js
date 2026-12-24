import { $ } from '../../ui'
import { groups, path } from '../skill-icons'
import { ease } from '../director'
import '../../styles/skills.css'

export function build({ opts }) {
  const long = $('.caps'),
    grid = document.createElement('div')
  grid.className = 'skill-rows'
  const cells = []
  for (const [category, tools] of Object.entries(groups)) {
    const row = document.createElement('div')
    row.innerHTML = '<h3>' + category + '</h3><ul></ul>'
    const list = row.querySelector('ul')
    list.style.setProperty(
      '--per-row',
      tools.length > 5 ? Math.ceil(tools.length / 2) : tools.length,
    )
    tools.forEach(([name, icon, color], i) => {
      const cell = document.createElement('li')
      const shape = '<path d="' + path(icon) + '"/></svg>'
      cell.style.setProperty('--tint', color)
      cell.style.setProperty('--wave', -(i * 0.42 + cells.length * 0.13) + 's')
      cell.innerHTML =
        '<button><svg class="ghost" viewBox="0 0 24 24" aria-hidden="true">' +
        shape +
        '<svg viewBox="0 0 24 24" aria-hidden="true">' +
        shape +
        '<span>' +
        name +
        '</span></button>'
      list.append(cell)
      cells.push({ cell, button: cell.firstElementChild })
    })
    grid.append(row)
  }
  long.replaceWith(grid)

  // The tile under the mouse takes more of its row and its neighbors make room.
  let timer, focused, hovered, active
  function select(next) {
    if (next === active) return
    active = next
    const row = next?.parentElement
    const at = row ? [...row.children].indexOf(next) : 0
    for (const { cell } of cells) {
      const near = cell.parentElement === row ? Math.abs([...row.children].indexOf(cell) - at) : 9
      cell.classList.toggle('lit', cell === next)
      cell.style.setProperty('--share', near === 0 ? 1.7 : near === 1 ? 0.84 : near < 9 ? 0.94 : 1)
    }
  }
  // One light follows the mouse over the whole wall, and the lit tile leans toward it.
  let light
  grid.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return
      const { clientX, clientY } = e
      cancelAnimationFrame(light)
      light = requestAnimationFrame(() => {
        const boxes = cells.map(({ button }) => button.getBoundingClientRect())
        cells.forEach(({ cell }, i) => {
          const b = boxes[i]
          cell.style.setProperty('--x', clientX - b.left + 'px')
          cell.style.setProperty('--y', clientY - b.top + 'px')
          if (cell !== active) return
          cell.style.setProperty('--ry', ((clientX - b.left) / b.width - 0.5) * 12 + 'deg')
          cell.style.setProperty('--rx', (0.5 - (clientY - b.top) / b.height) * 12 + 'deg')
        })
      })
    },
    opts,
  )
  for (const { cell, button } of cells) {
    cell.onpointerenter = (e) => {
      if (e.pointerType === 'mouse') {
        hovered = cell
        select(cell)
      }
    }
    cell.onpointerleave = () => {
      hovered = null
      select(focused)
    }
    button.onfocus = () => {
      if (button.matches(':focus-visible')) {
        focused = cell
        select(cell)
      }
    }
    button.onblur = () => {
      focused = null
      select(hovered)
    }
    button.onclick = (e) => {
      if (e.pointerType === 'mouse') return
      clearTimeout(timer)
      select(cell)
      timer = setTimeout(() => select(focused || hovered), 700)
    }
  }
  let previous
  return {
    update(f) {
      if (f.gather === previous) return
      previous = f.gather
      cells.forEach(({ cell }, i) => {
        const delay = (i / cells.length) * 0.4
        const move = 1 - ease(delay, delay + 0.6, f.gather)
        cell.style.transform = move
          ? 'translate3d(' + move * 24 + 'vw,' + move * 6 + 'vh,0) scale(' + (1 - move * 0.34) + ')'
          : ''
        cell.style.opacity = 1 - move
      })
    },
    dispose() {
      clearTimeout(timer)
      cancelAnimationFrame(light)
      grid.replaceWith(long)
    },
  }
}
