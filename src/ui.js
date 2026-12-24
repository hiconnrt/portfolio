export const $ = (s) => document.querySelector(s)
export const all = (s) => Array.from(document.querySelectorAll(s))
export function setup() {
  document.documentElement.classList.add('enhanced')
  const menu = $('#menu')
  function close() {
    menu?.setAttribute('aria-expanded', 'false')
  }
  if (menu) {
    menu.onclick = () =>
      menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true')
    document.addEventListener('click', (e) => {
      if (e.target !== menu) close()
    })
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
        close()
        menu.focus()
      }
    })
  }
  const items = all('[data-lightbox]')
  if (items.length) {
    const viewer = document.createElement('dialog')
    viewer.setAttribute('aria-label', 'Image viewer')
    viewer.setAttribute('data-lenis-prevent', '')
    viewer.innerHTML =
      '<div><span aria-live="polite"></span><button>Previous</button><button>Next</button><button autofocus>Close</button></div><img alt=""><p></p>'
    document.body.append(viewer)
    const [prev, next, exit] = viewer.querySelectorAll('button')
    prev.hidden = next.hidden = items.length === 1
    let index = 0
    function show(i) {
      index = (i + items.length) % items.length
      const el = items[index],
        source = el.querySelector('img'),
        img = viewer.querySelector('img')
      img.src = el.dataset.full || el.href || source.src
      img.alt = source.alt
      viewer.querySelector('span').textContent = index + 1 + ' / ' + items.length
      viewer.querySelector('p').textContent = el.dataset.cap || img.alt
    }
    items.forEach(
      (item, i) =>
        (item.onclick = (e) => {
          e.preventDefault()
          show(i)
          viewer.showModal()
        }),
    )
    prev.onclick = () => show(index - 1)
    next.onclick = () => show(index + 1)
    exit.onclick = () => viewer.close()
    viewer.onclick = (e) => {
      if (e.target === viewer) viewer.close()
    }
    viewer.onkeydown = (e) => {
      if (e.key === 'ArrowLeft') prev.click()
      if (e.key === 'ArrowRight') next.click()
    }
  }
  const copy = $('#copy')
  if (copy && navigator.clipboard) {
    copy.hidden = false
    copy.onclick = async () => {
      const status = copy.nextElementSibling
      try {
        await navigator.clipboard.writeText($('.mail').textContent)
        status.textContent = 'Copied'
      } catch {
        status.textContent = 'Select the email to copy it.'
      }
      setTimeout(() => (status.textContent = ''), 2200)
    }
  }
}
