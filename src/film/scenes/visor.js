import { TextureLoader, SRGBColorSpace, RepeatWrapping } from 'three'
import { quad } from '../screen'
import nebula from '../shaders/nebula.glsl?raw'
import { ease } from '../director'
export function build(kit) {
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
        map.anisotropy = kit.touch ? 4 : 16
        const show = () => {
          if (disposed) {
            map.dispose()
            return
          }
          kit.renderer.initTexture(map)
          u.sky.value = map
          kit.invalidate()
        }
        if (!kit.touch) show()
        // Decode away from the scrolling. It is the largest picture on the page.
        else
          createImageBitmap(map.image, {
            imageOrientation: 'flipY',
            premultiplyAlpha: 'none',
            colorSpaceConversion: 'none',
          })
            .then((bitmap) => {
              map.image = bitmap
              map.flipY = false
              map.addEventListener('dispose', () => bitmap.close())
            })
            .catch(() => {})
            .then(show)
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
    },
  }
}
