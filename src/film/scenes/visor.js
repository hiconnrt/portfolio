import { TextureLoader, SRGBColorSpace, RepeatWrapping } from 'three'
import { quad } from '../screen'
import nebula from '../shaders/nebula.glsl?raw'
import { ease } from '../director'
import { $ } from '../../ui'
export function build(kit) {
  const more = document.createElement('button'),
    details = document.createElement('dialog')
  more.className = 'link more-about'
  more.textContent = 'More about me'
  details.setAttribute('aria-label', 'About Javokhir')
  details.setAttribute('data-lenis-prevent', '')
  details.innerHTML = '<button>Close</button>'
  for (const el of document.querySelectorAll('.about__text p, #about .intro'))
    details.append(el.cloneNode(true))
  details.className = 'details'
  document.body.append(details)
  $('.about__text').append(more)
  more.onclick = () => details.showModal()
  details.querySelector('button').onclick = () => details.close()
  const sky = quad(nebula, {
    sky: null,
    aspect: 1,
    epoch: 0,
    travel: 0,
    heat: 0,
    rise: 0,
    phone: 0,
  })
  sky.mesh.renderOrder = -100
  kit.scene.add(sky.mesh)
  const u = sky.uniforms
  let disposed = false
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (disposed) return
      new TextureLoader().load('/planets/stars.webp', (map) => {
        if (disposed) {
          map.dispose()
          return
        }
        map.colorSpace = SRGBColorSpace
        map.wrapS = map.wrapT = RepeatWrapping
        map.anisotropy = 16
        u.sky.value = map
        kit.invalidate()
      })
    }),
  )
  return {
    update(f) {
      u.epoch.value = f.time
      u.heat.value = f.heat
      u.aspect.value = kit.width / kit.height
      u.phone.value = Number(kit.phone)
      u.travel.value = f.t
      u.rise.value = ease(2.27, 3.42, f.t)
    },
    dispose() {
      disposed = true
      u.sky.value?.dispose()
      sky.dispose()
      more.remove()
      details.remove()
    },
  }
}
