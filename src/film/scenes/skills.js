import { $ } from '../../ui'
import { groups, path } from '../skill-icons'
import { ease } from '../director'
import '../../styles/skills.css'

export function build(kit) {
  const section = $('#skills'),
    long = $('.caps'),
    grid = document.createElement('div')
  const note = document.createElement('p')
  note.className = 'learning-note'
  note.textContent = 'Still learning'
  grid.className = 'skill-rows'
  const cells = []
  for (const [category, tools] of Object.entries(groups)) {
    const row = document.createElement('div')
    row.innerHTML = '<h3>' + category + '</h3><ul></ul>'
    const list = row.querySelector('ul')
    for (const [name, icon, learning] of tools) {
      const cell = document.createElement('li')
      const button = document.createElement('button')
      button.className = learning ? 'learning' : ''
      button.setAttribute('aria-label', name + (learning ? ', still learning' : ''))
      button.innerHTML =
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
        path(icon) +
        '"/></svg><span>' +
        name
          .replace('Cryptography', 'Crypto<wbr>graphy')
          .replace('JavaScript', 'Java<wbr>Script')
          .replace('TypeScript', 'Type<wbr>Script') +
        '</span>'
      cell.append(button)
      list.append(cell)
      cells.push({ cell, button })
    }
    grid.append(row)
  }
  long.replaceWith(note, grid)
  let timer, focused, hovered, active
  function select(next) {
    if (next === active) return
    active = next
    const center = active?.getBoundingClientRect()
    const boxes = center ? cells.map(({ cell }) => cell.getBoundingClientRect()) : []
    cells.forEach(({ cell, button }, i) => {
      const on = cell === next
      cell.classList.toggle('lit', on)
      if (!center) {
        button.style.removeProperty('transform')
        return
      }
      const box = boxes[i],
        dx = box.left - center.left,
        dy = box.top - center.top
      const d = Math.hypot(dx, dy) || 1
      const force = Math.exp(-0.32 * (d / box.width) ** 2)
      const scale = on ? 1.24 : 1 - 0.13 * force
      const tx = (dx / d) * force * box.width * 0.15,
        ty = (dy / d) * force * box.height * 0.15
      button.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + scale + ')'
    })
  }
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
      timer = setTimeout(() => select(focused || hovered), 550)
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
      note.remove()
      grid.replaceWith(long)
    },
  }
}
